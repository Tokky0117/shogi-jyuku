const {test} = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const MODEL = "https://raw.githubusercontent.com/pixiv/three-vrm/d381848d37a6342b9e4b0c1dc94a91e0d0b95648/packages/three-vrm/examples/models/VRM1_Constraint_Twist_Sample.vrm";
test("VRM preview: all states, reactions, interruptions and cached model", {timeout:150000}, async t=>{
  const engine=process.env.BROWSER||"chromium";
  const browser=await require("playwright")[engine].launch({
    executablePath:process.env.BROWSER_PATH,
    ...(engine==="chromium"?{args:["--enable-unsafe-swiftshader"]}:{})
  });
  t.after(()=>browser.close());
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const page=await context.newPage(), errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  let downloads=0;
  if(process.env.VRM_FIXTURE) await page.route(MODEL,r=>{
    downloads++;
    return r.fulfill({path:path.resolve(process.env.VRM_FIXTURE),headers:{"Access-Control-Allow-Origin":"*"}});
  });
  const url=(process.env.APP_URL||"http://127.0.0.1:8080/")+"gallery.html?who=vrm&action=even";
  await page.goto(url);
  const art=page.locator("canvas[data-vrm=ready]");
  await art.waitFor({timeout:45000});
  assert.equal(await page.locator("#rank").isVisible(),false);
  assert.equal(await page.locator("#who option").count(),9);
  for(const s of ["behind","ahead","even"]){
    await page.tap('button[data-state="'+s+'"]');
    await page.waitForFunction(s=>document.querySelector("[data-vrm-state]")?.dataset.vrmState===s,s);
    assert.equal(await page.locator('button[data-state="'+s+'"]').getAttribute("aria-pressed"),"true");
  }
  for(const event of ["good","bad","win","lose"]){
    await page.tap('button[data-reaction="'+event+'"]');
    await page.waitForFunction(e=>document.querySelector("[data-vrm-reaction]")?.dataset.vrmReaction===e,event);
    await page.waitForFunction(()=>document.querySelector("[data-vrm-reaction]")?.dataset.vrmReaction==="",null,{timeout:10000});
  }
  await page.tap('button[data-reaction="good"]');
  await page.tap('button[data-reaction="lose"]');
  await page.tap('button[data-state="ahead"]');
  await page.waitForFunction(()=>document.querySelector("[data-vrm-state]")?.dataset.vrmState==="ahead");
  await page.tap("#play");
  const first=await art.getAttribute("data-clock");
  await page.waitForTimeout(350);
  assert.equal(await art.getAttribute("data-clock"),first);
  await page.tap("#play");
  await page.waitForFunction(n=>Number(document.querySelector("[data-vrm=ready]")?.dataset.clock)>Number(n),first);
  for(const [width,height] of [[320,568],[844,390],[1366,768]]){
    await page.setViewportSize({width,height});
    const rect=await page.locator("#play").boundingBox();
    assert.ok(rect.y+rect.height<=height+1);
    const box=await art.boundingBox();
    assert.ok(box.height>100 && box.width>100);
  }
  await page.selectOption("#who","0");
  await page.waitForSelector("canvas.puppet");
  assert.equal(await page.locator("#rank").isVisible(),true);
  await page.selectOption("#who","vrm");
  await art.waitFor();
  if(process.env.VRM_FIXTURE) assert.equal(downloads,1);
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>{}));
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const cacheReady=await page.evaluate(async()=>{
    const keys=await caches.keys();
    const core=keys.find(k=>k.startsWith("jyuku-") && /^jyuku-[0-9a-f]{16}$/.test(k));
    if(!core) return false;
    const cache=await caches.open(core);
    const paths=["gallery.html","gallery.js","vrm-demo.js","vrm/motions.json"];
    return (await Promise.all(paths.map(path=>cache.match(new URL(path,location.href))))).every(Boolean)
      && !!(await (await caches.open("jyuku-vrm-model-v1")).match("https://raw.githubusercontent.com/pixiv/three-vrm/d381848d37a6342b9e4b0c1dc94a91e0d0b95648/packages/three-vrm/examples/models/VRM1_Constraint_Twist_Sample.vrm"));
  });
  assert.ok(cacheReady,"preview files and the verified model are installed");
  // WebKit's Playwright offline emulation can reject navigation itself.
  // In WebKit, verify stored resources and a reload with external model
  // downloads disallowed instead. Chromium tests full offline navigation.
  if(engine==="webkit") await page.route(MODEL,r=>r.abort());
  else await context.setOffline(true);
  await page.reload();
  await art.waitFor({timeout:30000});
  if(engine!=="webkit") await context.setOffline(false);
  if(process.env.VRM_FIXTURE) assert.equal(downloads,1);
  assert.deepEqual(errors,[]);
});
