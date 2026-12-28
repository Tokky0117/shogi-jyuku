// After npm run build and npm start, run this with Playwright installed.
// BROWSER=webkit node --test tests/board.browser.cjs
const { test } = require("node:test");
const assert = require("node:assert/strict");
const browserType = require("playwright")[process.env.BROWSER || "chromium"];

test("the entire target square stays tappable, including captures and drops", async (t) => {
  const browser = await browserType.launch({
    executablePath: process.env.BROWSER_PATH,
  });
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  page.setDefaultTimeout(15000);
  const square = (usi) => page.locator('[data-square="' + usi + '"]');
  const waitPly = (n) =>
    page.waitForFunction(
      (n) => JSON.parse(localStorage.getItem("jyuku:playing")).moves.length === n,
      n,
    );
  // Use the original board coordinates. Tapping a locator's center would
  // still pass if CSS reduced the destination to a single pixel.
  async function move(from, to) {
    const target = square(to);
    const rect = await target.boundingBox();
    await from.tap();
    await page.waitForSelector('[data-square="' + to + '"].target');
    assert.deepEqual(await target.boundingBox(), rect);
    const { x, y, width, height } = rect;
    const tx = x + width * 0.84,
      ty = y + height * 0.16;
    assert.equal(
      await page.evaluate(
        ([x, y]) =>
          document.elementFromPoint(x, y)?.closest(".cell")?.dataset.square,
        [tx, ty],
      ),
      to,
    );
    await page.touchscreen.tap(tx, ty);
  }
  await page.goto(process.env.APP_URL || "http://127.0.0.1:8080/");
  await page.tap('[data-go="setup"]');
  await page.tap("#start");
  await page.waitForSelector("#board .cell");
  const board = await page.locator(".frame").boundingBox();
  const stage = await page.locator("#stage").boundingBox();
  assert.equal(await page.locator("#files, #ranks").evaluateAll(els => els.every(el => el.clientWidth === 0)), true);
  const grid = await page.locator("#board").boundingBox();
  assert.ok(Math.abs(grid.x + grid.width / 2 - 195) < 1);
  assert.ok(Math.abs(stage.y + stage.height - board.y) < 1);
  await move(square("7g"), "7f");
  await waitPly(2);
  // The CPU can choose a different reply. Resume the same opening for the capture test.
  await page.tap("#suspend");
  await page.evaluate(() => {
    const g = JSON.parse(localStorage.getItem("jyuku:playing"));
    g.moves = ["7g7f", "3c3d"];
    g.scores = {};
    localStorage.setItem("jyuku:playing", JSON.stringify(g));
  });
  await page.tap("#title [data-go=setup]");
  await page.tap("#start");
  await waitPly(2);
  await move(square("8h"), "2b");
  await page.tap("#promoted");
  await waitPly(4);
  await page.waitForSelector("#upper button");
  assert.deepEqual(await page.locator(".frame").boundingBox(), board);
  await move(page.locator("#lower button").filter({ hasText: "角" }), "5e");
  await page.waitForFunction(
    () => document.querySelector('[data-square="5e"]').textContent === "角",
  );
});

test("all four materials keep seven types in three rows with board-sized pieces", async t => {
  const browser = await browserType.launch({ executablePath: process.env.BROWSER_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: {width:320,height:568} });
  page.setDefaultTimeout(5000);
  await page.goto(process.env.APP_URL || "http://127.0.0.1:8080/");
  await page.evaluate(() => {
    const moves = "2h5h 5a4b 5h1h 8b9b 1h3h 9b6b 3h5h 3c3d 5h7h 2b7g 7h7g 2a3c 7g7c 8a7c 8h3c 4b3c 8i7g 7c6e 7g8e 6e5g 8e7c 6b7b 1g1f 7b7c 2i1g 7c7i 1g2e 3c4d 2e1c 7i9i 4i3h 5c5d 1i1g 6a5b 3i2h 9i6i 5i5h".split(" ");
    localStorage.setItem("jyuku:playing", JSON.stringify({
      id: "seven", side: "white", rival: 5, level: 3, moves, book: "yagura",
      effects: false, marks: [], scores: {}, started: Date.now(),
    }));
  });
  for (const skin of ["hinoki", "kaya", "lacquer", "marble"]) {
    await page.click("#title [data-go=settings]");
    await page.click('#skins [data-skin="' + skin + '"]');
    await page.click("#settingsBack");
    await page.click("#title [data-go=setup]");
    await page.click("#start");
    await page.waitForSelector("#lower .stone");
    assert.equal(await page.locator("#table").getAttribute("data-skin"), skin);
    assert.deepEqual(await page.evaluate(() => {
      const box = document.querySelector("#board .stone").getBoundingClientRect();
      const hand = [...document.querySelectorAll("#lower .stone")].map(el => el.getBoundingClientRect());
      const rows = hand.reduce((n, r) => { n[r.y] = (n[r.y] || 0) + 1; return n; }, {});
      return [
        Object.values(rows),
        hand.every(r => Math.abs(r.width - box.width) < 0.1 && Math.abs(r.height - box.height) < 0.1),
        document.querySelector("#opponent").getBoundingClientRect().y >= 0,
        getComputedStyle(document.querySelector("#lower"), "::before").opacity,
      ];
    }), [[3,3,1],true,true,"0.8"]);
    await page.click("#suspend");
  }
});
