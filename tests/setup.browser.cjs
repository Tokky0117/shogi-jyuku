const {test} = require("node:test");
const assert = require("node:assert/strict");
const base = process.env.APP_URL || "http://127.0.0.1:8080/";
test("rank wheel, portrait grid, random side and persistent title effects", async t => {
  const browser = await require("playwright").chromium.launch({executablePath:process.env.BROWSER_PATH});
  t.after(()=>browser.close());
  const p=await browser.newPage({viewport:{width:390,height:763},isMobile:true,hasTouch:true});
  const errors=[];p.on("pageerror",e=>errors.push(e.message));
  await p.goto(base+"#page=settings");
  await p.waitForSelector("#settings:not([hidden])");
  await p.locator("#effects").uncheck();
  await p.reload();
  assert.equal(await p.locator("#effects").isChecked(),false);
  await p.goto(base+"#page=setup");
  await p.waitForSelector("#roster button:nth-child(8)");
  assert.equal(await p.locator("#random").getAttribute("aria-pressed"),"true");
  assert.equal(await p.locator("#roster button").count(),8);
  await p.locator("#levelWheel button").last().evaluate(el=>el.click());
  await p.waitForFunction(()=>document.querySelector("#level").value==="8");
  await p.waitForTimeout(100);
  assert.equal(await p.locator("#level").inputValue(),"8");
  await p.locator("#roster button").nth(5).tap();
  assert.equal(await p.locator("#rivalName").innerText(),"宗玄");
  assert.equal(await p.locator("#rivalRate").innerText(),"勝率 —");
  for(const [width,height] of [[320,568],[390,763],[844,390]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(80);
    assert.equal(await p.evaluate(()=>{
      const config=document.querySelector("#config"), buttons=[...document.querySelectorAll("#roster button")], box=e=>e.getBoundingClientRect();
      const wheel=document.querySelector("#levelWheel"), chosen=wheel.querySelector('[aria-pressed="true"]');
      return config.scrollHeight<=config.clientHeight+2 &&
        box(buttons[0]).top===box(buttons[3]).top && box(buttons[4]).top>box(buttons[0]).top &&
        Math.abs((box(chosen).left+box(chosen).right)/2-(box(wheel).left+box(wheel).right)/2)<5 &&
        box(document.querySelector("#start")).bottom<=innerHeight;
    }),true, width+"x"+height);
  }
  await p.setViewportSize({width:390,height:763});
  if(process.env.CAPTURE) await p.screenshot({path:process.env.CAPTURE});
  await p.tap("#black");
  await p.tap("#start");
  await p.waitForSelector("#board .stone");
  assert.equal(await p.locator("#opponent").innerText(),"宗玄");
  const g=await p.evaluate(()=>JSON.parse(localStorage.getItem("jyuku:playing")));
  assert.equal(g.side,"black");assert.equal(g.level,8);assert.equal(g.effects,false);
  for(const expected of [true,false,true]){
    await p.tap("#mark");
    assert.equal(await p.locator("#mark").getAttribute("aria-pressed"),String(expected));
    assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem("jyuku:playing")).marks),expected?[0]:[]);
  }
  assert.deepEqual(errors,[]);
  await p.tap("#resign");assert.match(await p.locator("#confirmMessage").innerText(),/棋譜は保存されません/);
  await p.tap("#confirmNo");assert.equal(await p.locator("#confirmDialog").isVisible(),false);
});

test("CPU worker error automatically retries the same position with no normal-fallback toast", async t => {
  const browser=await require("playwright").chromium.launch({executablePath:process.env.BROWSER_PATH});
  t.after(()=>browser.close());
  const p=await browser.newPage({viewport:{width:390,height:763},isMobile:true,hasTouch:true});
  await p.addInitScript(()=>{
    window.events=[];
    let cpuAttempts=0;
    window.Worker=class{
      postMessage(m){
        if(m.init || m.includes?.("isready")){
          this.cpu = m.book != null || m.threads===1;
          queueMicrotask(()=>this.onmessage?.({data:"readyok"}));
          return;
        }
        if(!Array.isArray(m))return;
        const go=m.find(s=>s.startsWith("go "));
        if(!go)return;
        if(go.startsWith("go nodes") && go!=="go nodes 300000"){
          const position=m.find(s=>s.startsWith("position "));
          window.events.push(position);
          if(++cpuAttempts===1) queueMicrotask(()=>this.onmessage?.({data:"error injected"}));
          else setTimeout(()=>{if(!this.dead)this.onmessage?.({data:"bestmove 3c3d"});},300);
        }else queueMicrotask(()=>this.onmessage?.({data:"bestmove 7g7f"}));
      }
      terminate(){this.dead=true;}
    };
    const original=window.fetch;
    window.fetch=(url,...rest)=>String(url).includes("peta3.book.")?Promise.resolve(new Response(null,{status:404})):original(url,...rest);
  });
  await p.goto(base+"credits.html");
  await p.evaluate(()=>localStorage.setItem("jyuku:playing",JSON.stringify({
    id:"retry",side:"black",level:0,rival:0,book:"peta",effects:false,moves:["7g7f"],marks:[],scores:{},started:Date.now()
  })));
  await p.goto(base+"#page=live");
  await p.waitForFunction(()=>document.querySelector("#last")?.textContent==="CPU再起動中");
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem("jyuku:playing")).moves.length===2);
  assert.deepEqual(await p.evaluate(()=>window.events),["position startpos moves 7g7f","position startpos moves 7g7f"]);
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem("jyuku:playing")).moves),["7g7f","3c3d"]);
  assert.equal(await p.locator("#notice").isVisible(),false);
});

test("profile, press feedback, audio preference and VS persist",async t=>{
  const b=await require("playwright").chromium.launch({executablePath:process.env.BROWSER_PATH});
  t.after(()=>b.close());
  const p=await b.newPage({viewport:{width:390,height:844}});
  p.setDefaultTimeout(6000);
  const errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  await p.goto(base+"#page=settings");
  await p.fill("#playerName","太郎");
  await p.check("#sound");
  const item=p.locator("#avatars button").last();
  await item.hover();
  await p.mouse.down();
  await p.waitForTimeout(120);
  assert(+await item.evaluate(e=>getComputedStyle(e).scale)<1);
  await p.mouse.up();
  await p.reload();
  await item.waitFor();
  assert.equal(await item.getAttribute("aria-pressed"),"true");
  assert(await p.isChecked("#sound"));
  await p.goto(base+"#page=setup");
  await p.click("#start");
  await p.waitForSelector(".duel");
  assert.equal(await p.locator(".duelName").last().textContent(),"太郎");
  assert.match(await p.locator(".duelPlayer").evaluate(e=>e.style.backgroundImage),/avatar3/);
  await p.click(".duel");
  assert.deepEqual(errors,[]);
});
