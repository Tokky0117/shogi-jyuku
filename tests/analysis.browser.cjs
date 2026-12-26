const { test } = require("node:test");
const assert = require("node:assert/strict");
const base = process.env.APP_URL || "http://127.0.0.1:8080/";
test("parallel PWA, interrupt and resume, per-move scores, variation and offline", async t => {
  const browser = await require("playwright").chromium.launch({ executablePath:process.env.BROWSER_PATH });
  t.after(()=>browser.close());
  const page = await browser.newPage({ viewport:{width:375,height:667},isMobile:true,hasTouch:true });
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")console.log(m.text().slice(0,140))});
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,"hardwareConcurrency",{value:6});
    // Exercise the ordinary search path, even when the opening book is cached.
    const fetchOriginal = window.fetch;
    window.fetch = (url, ...args) => String(url).includes("peta3.book.")
      ? Promise.resolve(new Response(null, {status:404})) : fetchOriginal(url, ...args);
    window.log=[];
    window.Worker = class extends Worker {
      constructor(...args){super(...args);this.addEventListener("message",({data})=>{
        if(typeof data==="string" && /^(info depth 1 |bestmove|readyok|error)/.test(data))window.log.push(data.slice(0,55))
      })}
      postMessage(m,...args){window.log.push(m);return super.postMessage(m,...args)}
    };
  });
  page.setDefaultTimeout(15000);
  await page.goto(base+"#page=settings");
  await page.waitForSelector("#download:enabled");
  await page.reload();
  await page.waitForSelector("#download:enabled");
  assert.equal(await page.evaluate(()=>crossOriginIsolated),true);
  await page.evaluate(async()=>{
    const {archive}=await import("./storage.js");
    await archive({id:"review",marks:[],side:"black",result:"負け",reason:"投了",
      rival:0,level:1,moves:["7g7f","3c3d","2g2f","8c8d"],scores:{},finished:Date.now()});
    location.hash="page=review&id=review&ply=0";
  });
  await page.waitForSelector("#lines button:nth-child(3) .candidateScore");
  console.log("opening",await page.locator("#lines").innerText());
  await page.waitForFunction(()=>window.log.filter(x=>typeof x==="string"&&x.startsWith("info depth")).length>=2);
  await page.waitForTimeout(650);
  console.log("workers",await page.evaluate(()=>window.log));
  assert.deepEqual(await page.evaluate(()=>window.log.filter(x=>x.init).map(x=>x.threads).sort()),[1,4]);
  await page.tap("#next");
  await page.waitForFunction(()=>location.hash.includes("ply=1")&&document.querySelectorAll(".candidateScore").length===3);
  await page.waitForTimeout(800);
  const line=page.locator(".candidate").nth(1);
  await line.tap();
  await page.waitForSelector("#branch");
  assert.equal(await page.locator("#scoreTitle").innerText(),"候補（先手基準）");
  await page.tap("#return");
  await page.waitForSelector(".candidateScore");
  for (const [width,height] of [[390,844],[320,568],[375,667]]) {
    await page.setViewportSize({width,height});
    await page.waitForTimeout(150);
    assert(await page.evaluate(()=>[...document.querySelectorAll(".candidate")].every(el=>el.scrollWidth<=el.clientWidth+1 && el.getBoundingClientRect().bottom<=innerHeight+1)));
  }
  await page.waitForTimeout(650);
  console.log("resumed",await page.evaluate(()=>window.log.slice(-14)));
  assert.equal(await page.evaluate(()=>window.log.filter(x=>x.init&&x.threads===4).length),1);
  await page.context().setOffline(true);
  await page.reload();
  await page.waitForSelector(".candidateScore");
  assert.equal(await page.evaluate(()=>crossOriginIsolated),true);
  assert.deepEqual(errors,[]);
});
