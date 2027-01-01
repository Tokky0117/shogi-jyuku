const { test } = require("node:test");
const assert = require("node:assert/strict");
const base = process.env.APP_URL || "http://127.0.0.1:8080/";
async function setup(t, forceMiss = false) {
  const browser = await require("playwright").chromium.launch({executablePath:process.env.BROWSER_PATH});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  t.after(()=>assert.deepEqual(errors,[]));
  page.setDefaultTimeout(15000);
  await page.addInitScript(({forceMiss})=>{
    window.workerLog=[];
    let serial=0;
    const log=(id,event,data)=>window.workerLog.push({id,event,data,time:performance.now()});
    window.Worker=class extends Worker {
      constructor(...args){super(...args);this.id=++serial;
        this.addEventListener("message",({data})=>{
          if(typeof data==="string" && data.startsWith("bestmove"))log(this.id,"done",data);
        });
      }
      postMessage(m,...rest){if(m?.init)log(this.id,"init",m);
        if(m?.configureBook)log(this.id,"book",m.configureBook);
        if(Array.isArray(m)&&m.some(x=>x.startsWith("go ")))log(this.id,"go",m);
        return super.postMessage(m,...rest);
      }
      terminate(){log(this.id,"stop"); return super.terminate();}
    };
    if(forceMiss){
      const original=window.fetch;
      window.fetch=(url,...rest)=>String(url).includes("peta3.book.")
        ? Promise.resolve(new Response(null,{status:404})) : original(url,...rest);
    }
  },{forceMiss});
  await page.goto(base+"credits.html");
  await page.evaluate(forceMiss=>localStorage.setItem("jyuku:playing",JSON.stringify({
    id:"live-test",side:"black",level:0,rival:0,book:forceMiss?"none":"peta",
    effects:false,moves:[],marks:[],scores:{},started:Date.now()
  })),forceMiss);
  await page.goto(base+"#page=live");
  await page.waitForSelector("#board [data-square='7g']");
  return page;
}
async function humanMove(page) {
  await page.tap('[data-square="7g"]');
  const start=await page.evaluate(()=>performance.now());
  await page.tap('[data-square="7f"]');
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("jyuku:playing")).moves.length===2);
  return (await page.evaluate(()=>performance.now()))-start;
}
test("live book hits use real score for CPU and skip evaluation searches",async t=>{
  const page=await setup(t);
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("jyuku:playing")).scores[0]?.book===true);
  assert.equal(await page.evaluate(()=>window.workerLog.filter(x=>x.event==="go").length),0);
  assert.match(await page.locator("#liveEval").innerText(),/★\s*\+44/);
  const elapsed=await humanMove(page);
  assert(elapsed<10300);
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("jyuku:playing")).scores[2]?.book===true);
  const {g,events}=await page.evaluate(()=>({g:JSON.parse(localStorage.getItem("jyuku:playing")),events:window.workerLog}));
  assert.deepEqual(g.moves,["7g7f","8c8d"]);
  assert.equal(g.scores[1].score,44);
  assert.match(await page.locator("#liveEval").innerText(),/★/);
  assert.deepEqual(events.flatMap(x=>x.data?.book?.base || (x.event==="book"?x.data.base:[])),[{move:"8c8d",score:-44}]);
});
test("player move overlaps CPU and both evaluation lanes",async t=>{
  const page=await setup(t,true);
  await page.waitForFunction(()=>window.workerLog.filter(e=>e.event==="init").length===3);
  const elapsed=await humanMove(page);
  const events=await page.evaluate(()=>window.workerLog);
  const active=new Set(); let max=0;
  for(const e of events){
    if(e.event==="go")active.add(e.id);
    if(e.event==="done"||e.event==="stop")active.delete(e.id);
    max=Math.max(max,active.size);
  }
  const cpuGo=events.find(x=>x.event==="go"&&x.data.some(cmd=>/^go nodes 100$/.test(cmd)));
  const cpuDone=events.find(x=>x.id===cpuGo?.id&&(x.event==="done"||x.event==="stop"));
  assert(cpuGo&&cpuDone);
  assert(max<=3);
  const evaluations=events.filter(x=>x.event==="go"&&x.data.includes("go nodes 300000"));
  assert.equal(new Set(evaluations.map(e=>e.id)).size,2);
  assert(evaluations.every(e=>e.data.includes("setoption name MultiPV value 1")));
  assert(events.filter(x=>x.event==="init").every(x=>x.data.threads===1));
  assert(elapsed<10300, "response exceeded deadline: "+elapsed);
  assert(events.some(x=>x.id!==cpuGo.id&&x.time>=cpuDone.time&&(x.event==="done"||x.event==="stop")));
  console.log("response ms",Math.round(elapsed),"maximum active searches",max);
});

test("review marks book positions, not a score's source or the previous board",async t=>{
  const page=await setup(t);
  await page.evaluate(async()=>{
    const {archive}=await import("./storage.js");
    const moves=["9g9f","9c9d","1g1f","1c1d"];
    const scores={};
    for(let i=0;i<moves.length;i++){
      const line={unit:"cp",score:0,depth:16,pv:[moves[i]]};
      scores[i]={...line,lines:[line],stable:true};
    }
    await archive({id:"book-mark",side:"black",level:0,rival:0,book:"none",moves,
      marks:[],scores,inherited:{4:{unit:"cp",score:0,depth:0,book:true,stable:false}},
      result:"勝ち",reason:"投了",started:Date.now(),finished:Date.now()});
    location.hash="page=review&id=book-mark&ply=3";
  });
  await page.waitForFunction(()=>document.querySelector("#score")?.textContent.includes("★"));
  assert.match(await page.locator("#score").innerText(),/★\s*0/);
  await page.locator("#lines button").first().tap();
  await page.tap("#continuation .preview");
  await page.waitForSelector("#branch");
  assert.doesNotMatch(await page.locator("#score").innerText(),/★/);
  await page.waitForTimeout(300);
  assert.doesNotMatch(await page.locator("#score").innerText(),/★/);
  await page.tap("#return");
  await page.waitForFunction(()=>document.querySelector("#score")?.textContent.includes("★"));
  await page.tap("#next");
  await page.waitForFunction(()=>location.hash.includes("ply=4"));
  await page.waitForTimeout(300);
  assert.doesNotMatch(await page.locator("#score").innerText(),/★/);
});
