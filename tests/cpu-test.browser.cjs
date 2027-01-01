const {test} = require("node:test");
const assert = require("node:assert/strict");
test("CPU benchmark cancels and reports four fixed-node searches", async t => {
  const b = await require("playwright").chromium.launch({executablePath:process.env.BROWSER_PATH});
  t.after(()=>b.close());
  const p = await b.newPage({viewport:{width:390,height:844}});
  await p.goto((process.env.APP_URL || "http://127.0.0.1:8080/")+"#page=settings");
  await p.waitForSelector("#cpuTest");
  await p.evaluate(()=>{ const b=document.querySelector("#cpuTest"); b.click(); b.click(); });
  await p.waitForFunction(()=>document.querySelector("#testStatus").textContent==="中止");
  await p.click("#cpuTest");
  await p.waitForFunction(()=>document.querySelector("#testStatus").textContent.includes("平均探索時間"));
  const rows=await p.evaluate(()=>JSON.parse(localStorage.getItem("jyuku:diagnostics")).filter(e=>e.event==="test-sample"));
  assert.deepEqual(rows.map(r=>r.overlap),[false,true,true,false]);
  assert(rows.every(r=>r.nodes>=6700 && r.bestmove===rows[0].move && !r.reused));
});
