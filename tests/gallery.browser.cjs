const { test } = require("node:test");
const assert = require("node:assert/strict");
test("gallery plays only implemented motions without starting a game", async (t) => {
  const browser = await require("playwright")[
    process.env.BROWSER || "chromium"
  ].launch({ executablePath: process.env.BROWSER_PATH });
  t.after(() => browser.close());
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("worker", () => errors.push("unexpected worker"));
  await p.goto(
    (process.env.APP_URL || "http://127.0.0.1:8080/") +
      "gallery.html?who=1&action=behind",
  );
  await p.waitForSelector("canvas");
  await p.tap('[data-reaction="win"]');
  await p.waitForTimeout(800);
  if (process.env.SHOT) await p.screenshot({ path: "gallery.png" });
  await p.tap("#play");
  const image = () =>
    p.evaluate(() => document.querySelector("canvas").toDataURL());
  const first = await image();
  await p.waitForTimeout(180);
  assert.equal((await image()) === first, true);
  await p.tap("#play");
  await p.waitForTimeout(230);
  assert.notEqual((await image()) === first, true);
  for (const [width, height] of [
    [320, 568],
    [844, 390],
    [1366, 768],
  ]) {
    await p.setViewportSize({ width, height });
    const rect = await p.locator("#play").boundingBox();
    assert.ok(rect.y + rect.height <= height);
    const art = await p.locator(".actor").boundingBox();
    assert.ok(art.width > 160);
  }
  for (let i = 0; i < 8; i++) {
    await p.selectOption("#who", String(i));
    await p.selectOption("#rank", String(i + 1));
    assert.equal(await p.locator("#action option").count(), 3);
    if (i < 3) {
      await p.waitForSelector("canvas");
      await p.tap('[data-state="ahead"]');
      for (const event of ["win", "lose", "bad", "good"])
        await p.tap('[data-reaction="' + event + '"]');
      assert.equal(
        await p.locator('[data-state="ahead"]').getAttribute("aria-pressed"),
        "true",
      );
      assert.match(p.url(), /action=ahead/);
    } else await p.selectOption("#action", "good");
    await p.waitForSelector(i < 3 ? "canvas" : "#stage.surprise .actor");
  }
  await p.reload();
  assert.equal(await p.inputValue("#action"), "good");
  assert.equal(await p.inputValue("#who"), "7");
  assert.equal(await p.inputValue("#rank"), "8");
  assert.deepEqual(errors, []);
});
