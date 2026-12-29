// Playwright smoke tests against the built PWA (npm run build && npm start).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const base = process.env.APP_URL || "http://127.0.0.1:8080/";
async function open(t) {
  const browser = await require("playwright")[
    process.env.BROWSER || "chromium"
  ].launch({ executablePath: process.env.BROWSER_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => d.accept());
  t.after(() => assert.deepEqual(errors, []));
  return page;
}
test("live only, offline resumption, archive before zoom and static replay", async (t) => {
  const p = await open(t);
  // A real server outage. Some WebKit test builds intercept simulated
  // offline reloads in the inspector before the service worker sees them.
  const http = require("node:http");
  const proxy = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, base);
      if (url.origin !== new URL(base).origin) {
        res.writeHead(403).end();
        return;
      }
      const upstream = await fetch(url);
      res.writeHead(upstream.status, {
        "content-type":
          upstream.headers.get("content-type") || "application/octet-stream",
      });
      res.end(Buffer.from(await upstream.arrayBuffer()));
    } catch {
      res.destroy();
    }
  });
  await new Promise((resolve) => proxy.listen(0, "127.0.0.1", resolve));
  const origin =
    "http://127.0.0.1:" + proxy.address().port + new URL(base).pathname;
  function disconnect() {
    proxy.close();
    proxy.closeAllConnections();
  }
  t.after(disconnect);
  await p.goto(origin);
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await p.tap("[data-go=setup]");
  await p.locator("#roster button").nth(1).tap();
  await p.locator("#levelWheel button").last().evaluate(el => el.click());
  await require("./position.cjs")(p, 21);
  await p.tap("#start");
  await p.waitForSelector("#backdrop .puppet");
  await p.tap("#mark");
  await p.waitForFunction(() => navigator.serviceWorker.controller !== null);
  disconnect();
  await p.reload();
  await p.waitForSelector("#backdrop .puppet");
  assert.equal(await p.locator("#resign").innerText(), "投了");
  assert.equal(await p.locator("#mark").getAttribute("aria-label"), "要検討に記録済み");
  await p.tap("#resign");
  await p.tap("#confirmYes");
  await p.waitForSelector(".final-pose");
  assert.equal(
    await p.evaluate(() => localStorage.getItem("jyuku:playing")),
    null,
  );
  assert.equal(
    await p.evaluate(
      () =>
        new Promise((resolve) => {
          const r = indexedDB.open("shogi-jyuku");
          r.onsuccess = () => {
            const data = r.result
              .transaction("history")
              .objectStore("history")
              .getAll();
            data.onsuccess = () => {
              resolve(data.result[0].result);
              r.result.close();
            };
          };
        }),
    ),
    "負け",
  );
  await p.waitForFunction(() => {
    const box = document.querySelector(".final-pose")?.getBoundingClientRect();
    return (
      box &&
      Math.abs(box.y + box.height / 2 - innerHeight / 2) < 1 &&
      box.bottom > document.querySelector("#board").getBoundingClientRect().top
    );
  });
  if (process.env.CAPTURE) await p.screenshot({ path: process.env.CAPTURE });
  await p.tap("#analyze");
  await p.waitForSelector("#still .actor");
  assert.equal(await p.locator(".puppet,.final-pose").count(), 0);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto(origin + "#page=setup");
  await p.waitForSelector("#start");
  await p.tap("#start");
  await p.waitForSelector("#backdrop .actor");
  await p.waitForTimeout(300);
  assert.equal(await p.locator("#backdrop canvas,#stage.moving").count(), 0);
  await p.tap("#resign");
  await p.tap("#confirmYes");
  await p.waitForSelector("#title");
});
test("v2 migration clears stale homework and retains confirmed mistakes, marks and records", async (t) => {
  const p = await open(t);
  await p.goto(base + "credits.html");
  await p.evaluate(async () => {
    const { pack } = await import("./codec.js");
    const db = await new Promise((resolve, reject) => {
      const r = indexedDB.open("shogi-jyuku", 2);
      r.onupgradeneeded = () => {
        for (const s of ["history", "summary"])
          r.result.createObjectStore(s, { keyPath: "id" });
      };
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
    const tx = db.transaction(["history", "summary"], "readwrite");
    for (const id of ["pending", "confirmed"]) {
      const stable = id === "confirmed";
      const row = (score, move) => ({
        score,
        pv: [move],
        depth: 16,
        unit: "cp",
        stable,
      });
      const raw = pack({
        id,
        side: "black",
        result: "負け",
        reason: "投了",
        level: 2,
        rival: 1,
        book: "yokofu",
        finished: Date.now(),
        moves: ["9g9f", "3c3d"],
        marks: [1],
        scores: [row(10, "7g7f"), row(-480, "3c3d")],
      });
      delete raw.budgets;
      tx.objectStore("history").put(raw);
      tx.objectStore("summary").put({ id, problems: stable ? [] : [0] });
    }
    await new Promise((resolve) => (tx.oncomplete = resolve));
    db.close();
  });
  await p.goto(base);
  await p.tap("[data-go=tasks]");
  await p.tap("#exercises .history");
  await p.waitForSelector("#solution");
  assert.equal(await p.locator("#another").innerText(), "もう一度");
  await p.tap('[data-square="7g"]');
  await p.tap('[data-square="7f"]');
  assert.match(await p.locator("#response").innerText(), /正解/);
  await p.tap("#solution");
  await p.waitForSelector("#reviewTop");
  assert.match(p.url(), /id=confirmed/);
  await p.tap("#pins");
  assert.match(p.url(), /ply=1/);
  assert.equal(await p.locator("#comment").innerText(), "悪手");
  await p.tap("#toHistory");
  await p.waitForSelector("#games .history");
  assert.equal(await p.locator("#games .history").count(), 2);
});

test("title settings, 20-ply suspension and exit without archive", async (t) => {
  const p = await open(t);
  await p.goto(base);
  await p.tap("#title [data-go=settings]");
  assert.equal(await p.locator("#skins button").count(), 0);
  await p.evaluate(()=>localStorage.setItem("jyuku:skin","marble"));
  await p.reload();
  await p.tap("#settingsBack");
  await require("./position.cjs")(p, 20);
  for (let attempt = 0; attempt < 2; attempt++) {
    await p.tap("#title [data-go=setup]");
    await p.tap("#start");
    await p.waitForSelector("#resign");
    assert.equal(await p.locator("#table").getAttribute("data-skin"), "kaya");
    assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem("jyuku:playing")).moves.length), 20);
    assert.equal(await p.locator("#ply, #turn, #last:visible").count(), 0);
    assert.equal(await p.locator("#resign").innerText(), "終了");
    await p.tap(attempt ? "#resign" : "#suspend");
    if (attempt) await p.tap("#confirmYes");
    await p.waitForSelector("#title");
  }
  assert.equal(await p.evaluate(() => localStorage.getItem("jyuku:playing")), null);
  assert.equal(await p.evaluate(async () => (await import("./storage.js")).list().then(rows => rows.length)), 0);
});
