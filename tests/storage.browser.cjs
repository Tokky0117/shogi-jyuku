const { test } = require("node:test");
const assert = require("node:assert/strict");
const base = process.env.APP_URL || "http://127.0.0.1:8080/";
async function browserFor(t) {
  const browser = await require("playwright")[process.env.BROWSER || "chromium"]
    .launch({ executablePath: process.env.BROWSER_PATH });
  t.after(() => browser.close());
  return browser;
}
async function settings(browser) {
  const p = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true });
  p.setDefaultTimeout(8000);
  await p.goto(base + "#page=settings");
  await p.waitForSelector("#download:enabled");
  return p;
}
const game = {
  id:"sample", side:"black", marks:[1], level:1, rival:0, reason:"投了",
  finished:123456789, result:"負け", moves:["7g7f","3c3d"],
  scores:{0:{score:57, depth:14, unit:"cp", pv:["2g2f"], stable:true}},
};

test("reconnect, rebuild missing summary, transfer to isolated storage without overwriting", async t => {
  const b = await browserFor(t);
  const p = await settings(b);
  assert.equal(await p.evaluate(async g => {
    const original = indexedDB.open.bind(indexedDB);
    let db;
    indexedDB.open = (...args) => {
      const r = original(...args);
      r.addEventListener("success", () => { db = r.result; });
      return r;
    };
    const s = await import("./storage.js");
    await s.archive(g);
    const tx = db.transaction("summary", "readwrite");
    tx.objectStore("summary").clear();
    await new Promise(resolve => tx.oncomplete = resolve);
    db.close();
    await s.list();
    return new Promise(resolve => {
      const r = db.transaction("summary").objectStore("summary").count();
      r.onsuccess = () => resolve(r.result);
    });
  }, game), 1);
  await p.reload();
  assert.ok(await p.locator("#importGames").evaluate(el => el.getBoundingClientRect().bottom <= innerHeight));
  const download = p.waitForEvent("download");
  await p.click("#exportGames");
  const file = await (await download).path();
  const other = await settings(b);
  const read = () => other.evaluate(async () => (await import("./storage.js")).loadGame("sample"));
  assert.equal(await read(), undefined);
  await other.setInputFiles("#gameFile", file);
  await other.getByText("1局を追加しました").waitFor();
  const record = await read();
  assert.deepEqual(record.moves, game.moves);
  assert.deepEqual(record.marks, game.marks);
  assert.equal(record.scores[0].score, 57);
  await other.evaluate(async g => (await import("./storage.js")).archive({...g, marks:[0]}), game);
  await other.setInputFiles("#gameFile", file);
  await other.getByText("追加する棋譜はありません").waitFor();
  assert.deepEqual((await read()).marks, [0]);
  const invalid = {format:"shogi-jyuku-1", games:[
    {...game,id:"other"}, {...game,id:"invalid",moves:["7g7d"]},
  ]};
  await other.setInputFiles("#gameFile", {name:"bad.json", mimeType:"application/json",
    buffer:Buffer.from(JSON.stringify(invalid))});
  await other.getByText("将棋塾の棋譜ファイルを確認してください").waitFor();
  await other.goto(base + "#page=archive");
  await other.reload();
  await other.waitForSelector("#games .history");
  assert.equal(await other.locator("#games .history").count(), 1);
});

test("failure of final local snapshot does not prevent archive", async t => {
  const p = await settings(await browserFor(t));
  p.on("dialog", d => d.accept());
  await p.goto(base + "#page=setup");
  await require("./position.cjs")(p, 21);
  await p.click("#start");
  await p.waitForSelector("#resign");
  await p.evaluate(() => {
    Storage.prototype.setItem = () => { throw new DOMException("full","QuotaExceededError"); };
  });
  await p.click("#resign");
  await p.click("#confirmYes");
  await p.waitForFunction(() => !localStorage.getItem("jyuku:playing"));
  await p.goto(base + "#page=archive");
  await p.waitForSelector("#games .history");
});

test("failed archive retains outcome, blocks navigation, and retries from the dialog", async t => {
  const p = await settings(await browserFor(t));
  await p.goto(base + "#page=setup");
  await require("./position.cjs")(p, 21);
  await p.click("#start");
  await p.waitForSelector("#resign");
  await p.evaluate(() => {
    window.originalTransaction = IDBDatabase.prototype.transaction;
    IDBDatabase.prototype.transaction = function(...args) {
      if (args[1] === "readwrite") throw new DOMException("failed", "QuotaExceededError");
      return window.originalTransaction.apply(this,args);
    };
  });
  await p.click("#resign");
  await p.click("#confirmYes");
  await p.waitForSelector("#outcome[open]");
  assert.match(await p.locator("#outcomeError").innerText(), /保存できません/);
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem("jyuku:playing")).result), "負け");
  await p.click("#toTitle");
  await p.waitForSelector("#outcomeError:not([hidden])");
  assert.equal(await p.locator("#outcome").isVisible(),true);
  await p.evaluate(() => { IDBDatabase.prototype.transaction = window.originalTransaction; });
  await p.click("#toTitle");
  await p.waitForSelector("#title:not([hidden])");
  assert.equal(await p.evaluate(() => localStorage.getItem("jyuku:playing")), null);
  await p.goto(base + "#page=archive");
  await p.waitForSelector("#games .history");
});

test("quota failure holds the live position until a successful retry", async t => {
  const p = await settings(await browserFor(t));
  await p.goto(base + "#page=setup");
  await require("./position.cjs")(p, 20);
  await p.click("#start");
  await p.waitForSelector("#resign");
  const initial = await p.evaluate(() => JSON.parse(localStorage.getItem("jyuku:playing")));
  await p.evaluate(() => {
    window.originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key,value) {
      if (key === "jyuku:playing") throw new DOMException("full","QuotaExceededError");
      return window.originalSetItem.call(this,key,value);
    };
  });
  await p.click("#suspend");
  await p.waitForSelector("#confirmDialog[open]");
  assert.match(await p.locator("#confirmTitle").innerText(), /一時保存できません/);
  assert.match(p.url(), /page=live/);
  await p.click("#confirmYes");
  await p.waitForSelector("#confirmError:not([hidden])");
  assert.equal(await p.locator("#confirmDialog").isVisible(),true);
  await p.evaluate(() => { Storage.prototype.setItem = window.originalSetItem; });
  await p.click("#confirmYes");
  await p.waitForSelector("#confirmDialog",{state:"hidden"});
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem("jyuku:playing")).id), initial.id);
  await p.click("#suspend");
  await p.waitForSelector("#title:not([hidden])");
});

// Set OLD_DIST to a previous release to test a real Service Worker replacement.
test("update keeps archived and interrupted games", {skip: !process.env.OLD_DIST}, async t => {
  const fs = require("node:fs");
  const path = require("node:path");
  let root = process.env.OLD_DIST;
  const server = require("node:http").createServer((req, res) => {
    if (req.url === "/outside") return res.writeHead(200, {"Content-Type":"text/html"}).end("ok");
    const name = new URL(req.url, "http://localhost").pathname.slice(5) || "index.html";
    const type = {js:"text/javascript",html:"text/html",css:"text/css",wasm:"application/wasm"};
    fs.readFile(path.join(root, name), (err, body) => {
      if (err) return res.writeHead(404).end();
      res.writeHead(200, {"Content-Type":type[name.split(".").pop()] || "application/octet-stream",
        "Cache-Control":"no-store"}).end(body);
    });
  });
  await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
  t.after(() => {server.close(); server.closeAllConnections();});
  const origin = "http://127.0.0.1:" + server.address().port + "/";
  const b = await browserFor(t);
  const ctx = await b.newContext();
  const p = await ctx.newPage();
  await p.goto(origin + "app/#page=settings");
  await p.waitForSelector("#download:enabled");
  await p.reload();
  await p.evaluate(async g => {
    const s = await import("./storage.js");
    await s.archive(g);
    s.snapshot({...g, id:"playing",result:null,finished:null});
  }, game);
  root = "dist";
  await p.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    await reg.update();
  });
  await p.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    const worker = reg.installing || reg.waiting;
    if (!worker) throw Error("No update found");
    while (worker.state !== "installed") {
      if (worker.state === "redundant") throw Error("Installation failed");
      await new Promise(resolve => worker.addEventListener("statechange", resolve, {once:true}));
    }
  });
  await p.close();
  // A client opened immediately after close can still be controlled by the
  // previous worker. Wait outside the scope for activation.
  const q = await ctx.newPage();
  await q.goto(origin + "outside");
  await q.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration("/app/");
    const worker = reg.waiting || reg.active;
    while (worker.state !== "activated") {
      if (worker.state === "redundant") throw Error("Activation failed");
      await new Promise(resolve => worker.addEventListener("statechange", resolve, {once:true}));
    }
  });
  await q.goto(origin + "app/#page=settings");
  await q.waitForSelector("#exportGames");
  await q.goto(origin + "app/#page=archive");
  await q.waitForSelector("#games .history");
  assert.deepEqual(await q.evaluate(async () => {
    const s = await import("./storage.js");
    const g = await s.loadGame("sample");
    return [g.moves, g.marks, g.scores[0].score, s.restore().id];
  }), [game.moves,game.marks,57,"playing"]);
});
