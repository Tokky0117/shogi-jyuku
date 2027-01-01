const { test } = require("node:test");
const assert = require("node:assert/strict");
test("duel labels have identical geometry, skip, resume, all-rounder and effects", async (t) => {
  const b = await require("playwright").chromium.launch({
    executablePath: process.env.BROWSER_PATH,
  });
  t.after(() => b.close());
  const p = await b.newPage({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
  });
  p.setDefaultTimeout(7000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(
    (process.env.APP_URL || "http://127.0.0.1:8080/") + "#page=setup",
  );
  await p.waitForSelector(".rivalIcon");
  await p.locator(".rivalIcon").last().tap();
  await p.tap("#black");
  await p.tap("#start");
  await p.waitForSelector(".duel");
  const labels = await p
    .locator(".duelLabel")
    .evaluateAll((items) =>
      items.map((e) => [
        e.offsetWidth,
        e.offsetHeight,
        e.firstChild.innerText,
        e.lastChild.className,
      ]),
    );
  assert.equal(labels.length, 2);
  assert.deepEqual(labels[0].slice(0, 2), labels[1].slice(0, 2));
  assert.deepEqual(
    labels.map((l) => l.slice(2)),
    [
      ["悠", "gote"],
      ["あなた", "sente"],
    ],
  );
  assert.equal(await p.locator(".gote").evaluate(el=>getComputedStyle(el,"::before").transform),"none");
  const current = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("jyuku:playing")));
  const style = (await current()).cpuStyle;
  assert.ok(["best", "attack", "defense"].includes(style));
  await p.tap(".duel");
  await p.waitForSelector(".duel", { state: "detached" });
  await p.reload();
  await p.waitForSelector("#board .stone");
  assert.equal(await p.locator(".cutin").count(), 0);
  assert.equal((await current()).cpuStyle, style);
  await p.tap('[data-square="7g"]');
  await p.tap('[data-square="7f"]');
  assert.equal(await p.locator(".impact.promote").count(), 1);
  assert.deepEqual(errors, []);
});
