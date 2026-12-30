const { test } = require("node:test");
const assert = require("node:assert/strict");
const base = process.env.APP_URL || "http://127.0.0.1:8080/";
async function open(t) {
  const browser = await require("playwright").chromium.launch({
    executablePath: process.env.BROWSER_PATH,
  });
  t.after(() => browser.close());
  const p = await browser.newPage({
    viewport: { width: 390, height: 763 },
    hasTouch: true,
    isMobile: true,
  });
  p.setDefaultTimeout(6500);
  p.on("dialog", (d) => d.accept());
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  t.after(() => assert.deepEqual(errors, []));
  await p.goto(base + "#page=settings");
  await p.waitForSelector("#download:enabled");
  await require("./position.cjs")(p, 21);
  await p.evaluate(async () => {
    const { archive, restore } = await import("./storage.js");
    const g = restore();
    const scores = g.moves.map((usi, i) => ({
      unit: "cp",
      depth: 16,
      pv: [usi],
      stable: true,
      score: i === 2 ? 800 : 0,
    }));
    await archive({
      ...g,
      id: g.id,
      scores,
      effects: false,
      rival: 3,
      level: 3,
      side: "black",
      finished: Date.now(),
      reason: "投了",
      result: "勝ち",
    });
    location.hash = "page=review&id=" + g.id + "&ply=4";
  });
  await p.waitForSelector("#moves [aria-current]");
  return p;
}
test("wheel updates the board immediately, flip preserves perspective and dragging synchronizes the wheel", async (t) => {
  const p = await open(t);
  for (const [width, height] of [
    [320, 568],
    [768, 1024],
    [844, 390],
    [390, 763],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(80);
    const diffs = await p.evaluate(() => {
      const box = (sel) => document.querySelector(sel).getBoundingClientRect();
      return [
        box(".frame").top - box("#moves").top,
        box(".frame").bottom - box("#moves").bottom,
        box("#upper").height - box("#flipBoard").height,
        box("#prev").height - box("#lower").height,
      ];
    });
    assert.ok(
      diffs.every((x) => Math.abs(x) < 1),
      JSON.stringify({ width, diffs }),
    );
  }
  await p.tap("#flipBoard");
  assert.equal(await p.locator("#topName").innerText(), "▲あなた");
  assert.equal(await p.locator("#bottomName").innerText(), "△律");
  assert.equal(await p.locator("#files small").first().innerText(), "1");
  await p.evaluate(() => (document.querySelector("#moves").scrollTop = 0));
  await p.waitForURL(/ply=0/, { timeout: 180 });
  await p.waitForURL(/ply=0/);
  const b = await p.locator("#graph").boundingBox();
  await p.mouse.move(b.x + 34, b.y + 22);
  await p.mouse.down();
  await p.mouse.move(b.x + b.width - 7, b.y + 22, { steps: 4 });
  await p.mouse.up();
  await p.waitForURL(/ply=21/);
  await p.waitForTimeout(275);
  assert.equal(
    await p.locator("#moves .chosen").getAttribute("data-ply"),
    "21",
  );
});
test("practice is saved separately, survives a rematch, and is excluded from stats", async (t) => {
  const p = await open(t);
  await p.tap("#practice");
  await p.waitForSelector("#resign");
  const current = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("jyuku:playing")));
  const g = await current();
  assert.equal(g.startPly, 4);
  assert.deepEqual(g.moves, ["9g9f", "9c9d", "8g8f", "8c8d"]);
  assert.equal(g.rival, 3);
  assert.equal(g.side, "black");
  assert.equal(await p.locator("#resign").innerText(), "投了");
  await p.tap("#resign");
  await p.tap("#confirmYes");
  await p.waitForSelector("#outcome");
  await p.tap("#rematch");
  await p.waitForSelector("#outcome", { state: "hidden" });
  const replay = await current();
  assert.notEqual(g.id, replay.id);
  assert.deepEqual(g.moves, replay.moves);
  assert.equal(replay.startPly, 4);
  await p.tap("#resign");
  await p.tap("#confirmYes");
  await p.tap("#toTitle");
  await p.tap('[data-go="archive"]');
  await p.waitForSelector("#games .history");
  assert.equal(await p.locator("#games .history").count(), 3);
  assert.equal(
    await p
      .locator("#games .history")
      .filter({ hasText: "途中局面から" })
      .count(),
    2,
  );
  await p.tap("#statsTab");
  await p.waitForSelector(".rating");
  assert.match(await p.locator(".rating").innerText(), /1516/);
  assert.match(await p.locator(".rating").innerText(), /1勝 0敗/);
  await p.getByText("直近3か月", { exact: true }).tap();
  await p.waitForURL(/months=3$/);
  await p.getByText("直近1年", { exact: true }).tap();
  await p.waitForURL(/months=12$/);
});
test("marked CPU turn is playable, and review cannot overwrite a suspended game", async (t) => {
  const p = await open(t);
  await p.tap("#next");
  await p.tap("#savePoint");
  await p.tap("#toHistory");
  await p.tap("#backArchive");
  await p.tap('[data-go="tasks"]');
  await p.tap("#marksTab");
  await p.tap("#exercises .history");
  await p.waitForSelector("#taskSide");
  assert.match(await p.locator("#taskSide").innerText(), /後手/);
  await p.tap('[data-square="7c"]');
  await p.tap('[data-square="7d"]');
  assert.match(await p.locator("#response").innerText(), /正解/);
  await p.tap("#solution");
  await p.waitForSelector("#savePoint");
  await require("./position.cjs")(p, 20);
  await p.tap("#practice");
  await p.getByText(/中断中の対局を終了/).waitFor();
  assert.equal(
    await p.evaluate(
      () => JSON.parse(localStorage.getItem("jyuku:playing")).moves.length,
    ),
    20,
  );
  await p.tap("#savePoint");
  assert.equal(
    await p.locator("#savePoint").getAttribute("aria-pressed"),
    "false",
  );
});

test("bookmarks persist independently on add and removal across reloads", async (t) => {
  const p = await open(t);
  await p.tap("#savePoint");
  await p.tap("#next");
  await p.tap("#savePoint");
  await p.tap("#prev");
  await p.tap("#savePoint");
  await p.waitForFunction(async () => {
    const { loadGame } = await import("./storage.js");
    const game = await loadGame(
      new URLSearchParams(location.hash.slice(1)).get("id"),
    );
    return game?.marks.join(",") === "5";
  });
  await p.reload();
  await p.waitForSelector("#moves [aria-current]");
  assert.equal(
    await p.locator("#savePoint").getAttribute("aria-pressed"),
    "false",
  );
  await p.tap("#pins");
  assert.equal(
    await p.locator("#savePoint").getAttribute("aria-pressed"),
    "true",
  );
  await p.tap("#savePoint");
  assert.equal(await p.locator("#pins").isVisible(), false);
});
