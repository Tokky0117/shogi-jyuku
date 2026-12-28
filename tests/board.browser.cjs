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
    await page.evaluate(skin=>{
      const g=JSON.parse(localStorage.getItem("jyuku:playing"));
      g.rival={hinoki:0,kaya:1,marble:2,lacquer:3}[skin];
      localStorage.setItem("jyuku:playing",JSON.stringify(g));
    },skin);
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
  await page.evaluate(async()=>{
    const {archive,restore}=await import("./storage.js");
    const g=restore();
    await archive({...g,result:"負け",reason:"投了",finished:Date.now()});
    location.hash="page=review&id=seven&ply="+g.moves.length;
  });
  await page.waitForSelector("#below .stone");
  for (const area of ["#lower","#upper"]) {
    const hand=await page.evaluate(selector=>{
      const box=document.querySelector("#board .stone").getBoundingClientRect();
      const list=[...document.querySelectorAll(selector+" .stone")].map(e=>e.getBoundingClientRect());
      return [list.length,new Set(list.map(r=>r.y)).size,
        list.every(r=>Math.abs(r.width-box.width)<.1 && Math.abs(r.height-box.height)<.1)];
    },area);
    assert.deepEqual(hand,[7,1,true]);
    await page.click("#flipBoard");
  }

});

test("fixed app blocks pinch gestures and aligns the lower controls", async t => {
  const browser = await browserType.launch({ executablePath: process.env.BROWSER_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: {width:390,height:763}, isMobile:true, hasTouch:true,
  });
  await page.goto(process.env.APP_URL || "http://127.0.0.1:8080/");
  await require("./position.cjs")(page,20);
  await page.tap("#title [data-go=setup]");
  await page.tap("#start");
  await page.waitForSelector("#board .stone");
  for (const size of [{width:390,height:763},{width:320,height:568},{width:844,height:390}]) {
    await page.setViewportSize(size);
    const layout = await page.evaluate(() => {
      const rect = id => document.getElementById(id).getBoundingClientRect();
      const close = (a,b) => Math.abs(a-b) < 1;
      const app = document.querySelector("#app");
      window.scrollTo(100,100);
      return [
        getComputedStyle(app).position === "fixed",
        getComputedStyle(document.body).position === "fixed",
        window.scrollX === 0 && window.scrollY === 0,
        close(rect("mark").height,rect("suspend").height),
        close(rect("mark").height,rect("resign").height),
        close(rect("lower").bottom,rect("liveEval").bottom),
        rect("mark").bottom <= rect("liveEval").top,
        rect("name").bottom <= rect("opponentDetail").top,
        close(rect("strength").top,rect("opponentDetail").top + (rect("opponentDetail").height-rect("strength").height)/2),
        rect("lower").bottom <= innerHeight,
      ];
    });
    assert.deepEqual(layout, Array(10).fill(true), JSON.stringify(size));
  }
  await page.setViewportSize({width:390,height:763});
  assert.deepEqual(await page.evaluate(() => {
    const target = document.querySelector("#board .cell");
    function event(type, count) {
      const e = new Event(type, {bubbles:true,cancelable:true});
      Object.defineProperty(e, "touches", {value: Array(count).fill({})});
      target.dispatchEvent(e);
      return e.defaultPrevented;
    }
    return [event("touchstart",1),event("touchmove",1),
      event("touchstart",2),event("touchmove",2),event("gesturestart",2),
      event("gesturechange",2),event("gestureend",2)];
  }), [false,false,true,true,true,true,true]);
  if ((process.env.BROWSER || "chromium") === "chromium") {
    const cdp = await page.context().newCDPSession(page);
    for (const reverse of [false,true]) {
      const points = d => [{x:195-d,y:370,id:1},{x:195+d,y:370,id:2}];
      await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points(reverse?100:20)});
      for (let i=1;i<=8;i++) {
        await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:points(reverse?100-i*10:20+i*10)});
      }
      await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
      assert.equal(await page.evaluate(()=>visualViewport.scale),1);
    }
  }
});
