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
      (n) => document.querySelector("#ply").textContent === n + "手目",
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
  assert.ok(Math.abs(stage.y + stage.height - board.y) < 1);
  await move(square("7g"), "7f");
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
