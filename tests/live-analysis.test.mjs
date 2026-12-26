import { test } from "node:test";
import assert from "node:assert/strict";
import { Analyst, LiveAnalyst } from "../app/analysis.js";
import { grade, judge, positionValue, reuseCandidateValue } from "../app/judgment.js";
import { pack, unpack, summary } from "../app/codec.js";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const rows = (depth, score, moves = ["7g7f", "2g2f", "6i7h"]) =>
  moves.map((m, i) => ({ depth, score: score-i*400, unit: "cp", pv: [m] }));
const game = (moves = [], side = "black") => ({ id: "live", moves, side, marks: [], scores: {} });
const tick = () => new Promise(resolve => setImmediate(resolve));
function stub(a) {
  const calls = [];
  a.runners = [0, 1].map(slot => ({
    state: "idle",
    run(position, options, done, progress, fail, limit) {
      this.state = "searching";
      calls.push({ slot, position, options, done, progress, fail, limit });
    },
    stop() { if (this.state === "searching") this.state = "stopping"; },
    dispose() { this.state = "off"; this.disposed = true; }
  }));
  return calls;
}
const book = (score, moves) => {
  const lines = rows(0, score, moves);
  return { ...lines[0], lines, book: true, stable: false };
};

test("valid book hit completes without starting any engine, including White", async () => {
  const g = game(["7g7f"], "white");
  const a = new LiveAnalyst(g, () => {}, {book: async () => rows(0, 200, ["3c3d", "8c8d", "4a3b"])});
  const calls = stub(a);
  a.playerTurn(1);
  await a.jobs[0].done;
  assert.equal(calls.length, 0);
  assert.equal(g.scores[1].score, -200);
  assert.equal(g.scores[1].lines[1].score, 200);
  assert.equal(g.scores[1].book, true);
  assert.deepEqual(unpack(pack(g)).scores, g.scores);
  a.pause();
});

test("book miss and unverified extreme values fall back to ordinary exploration", async () => {
  for (const result of [[], rows(0, 99979), rows(0, -32768)]) {
    const g = game();
    const a = new Analyst(g, () => {}, {book: async () => result});
    const calls = stub(a);
    a.focus(0, true);
    await tick();
    assert.equal(calls.length, 1);
    assert.equal(calls[0].options.analysis, true);
    assert.equal(g.scores[0], undefined);
    calls[0].progress(rows(12, 50));
    assert.equal(g.scores[0].score, 50);
    a.pause();
  }
});

test("one live lane continues the previous position, then new candidates, and rejects stale results", async () => {
  const g = game();
  const a = new LiveAnalyst(g, () => {});
  const calls = stub(a);
  a.playerTurn(0);
  const old = calls[0];
  g.moves.push("2g2f");
  const done = a.cpuTurn(1, performance.now() + 2000);
  assert.equal(calls.length, 1);
  assert.equal(a.jobs[0].ply, 0);
  assert.equal(a.jobs[1], null);
  for (let d = 12; d <= 14; d++) old.progress(rows(d, 200));
  await tick();
  assert.equal(calls.length, 2);
  assert.equal(calls[1].position, "position startpos moves 2g2f");
  assert.equal(calls[1].slot, 0);
  assert.equal(g.scores[1], undefined);
  assert.equal(positionValue(g, 1).score, -200);
  assert.equal(positionValue(g, 1).inherited, true);
  assert.deepEqual(unpack(pack(g)).inherited, g.inherited);
  assert.equal(grade(g, 1), "悪手");
  old.progress(rows(30, 999));
  assert.equal(g.scores[0].score, 200);
  for (let d = 12; d <= 14; d++) calls[1].progress(rows(d, 190, ["3c3d","8c8d","4a3b"]));
  await done;
  assert.equal(positionValue(g, 1).score, -190);
  assert.equal(positionValue(g, 1).inherited, undefined);
  assert.deepEqual(a.jobs, [null,null]);
  assert.equal(a.runners[0].state, "off");
  a.pause();
});

test("live CPU-first deadline cancels old exploration even without a result", async () => {
  const g = game([], "white");
  const a = new LiveAnalyst(g, () => {});
  const calls = stub(a);
  const start = performance.now();
  await a.cpuTurn(0, start + 150);
  assert.equal(calls.length, 1);
  assert(performance.now() - start < 600);
  assert.equal(a.runners[0].disposed, true);
  assert.deepEqual(a.jobs, [null,null]);
  calls[0].progress(rows(21, 500));
  assert.equal(g.scores[0], undefined);
  a.pause();
});

test("paused live lookup does not launch a late engine or update another turn", async () => {
  let resolve;
  const g = game();
  const a = new LiveAnalyst(g, () => {}, {book: () => new Promise(r => { resolve=r; })});
  const calls = stub(a);
  a.playerTurn(0);
  a.pause();
  resolve(rows(0, 30));
  await tick();
  assert.equal(calls.length, 0);
  assert.equal(g.scores[0], undefined);
});

test("book and ordinary results compare in both directions; candidate value takes priority", () => {
  for (let source=0; source<2; source++) {
    const g=game(["9g9f"]);
    const before=book(200,["7g7f","2g2f","6i7h"]);
    // First candidate set always belongs to Black; second is already signed.
    const after=book(-500,["3c3d","8c8d","4a3b"]);
    g.scores[0]=source ? {...before, book:false, depth:18, stable:true,
      lines:before.lines.map(r=>({...r,depth:18}))} : before;
    g.scores[1]=source ? after : {...after, book:false, depth:18, stable:true,
      lines:after.lines.map(r=>({...r,depth:18}))};
    assert.equal(grade(g,1),"悪手");
    assert.deepEqual(summary(g).problems,[0]);
    g.scores[source ? 0 : 1].stable=false;
    assert.equal(judge(g,1).pending,true);
  }
  const g=game(["2g2f"]);
  g.scores[0]=book(200,["7g7f","2g2f","6i7h"]);
  assert(reuseCandidateValue(g,1));
  assert.equal(positionValue(g,1).score,-200);
  assert.equal(grade(g,1),"悪手");
  assert.equal(g.scores[1],undefined);
  g.scores[1]=book(100,["3c3d","8c8d","4a3b"]);
  assert.equal(grade(g,1),"悪手");
  assert.equal(positionValue(g,1).score,100);
});

test("White candidate reuse is already Black-relative; mate is not converted to cp", () => {
  const g=game(["7g7f","3c3d"],"white");
  g.scores[1]={...book(-200,["3c3d","8c8d","4a3b"]), score:-200};
  assert(reuseCandidateValue(g,2));
  assert.equal(positionValue(g,2).score,-200);
  g.scores[1]={unit:"mate",score:-5,depth:14,stable:true,pv:["3c3d"]};
  assert(reuseCandidateValue(g,2));
  assert.equal(positionValue(g,2).unit,"mate");
  assert.equal(positionValue(g,2).score,-1);
});

test("CPU worker receives real book score while self-made entry retains dummy 0", async () => {
  const writes=new Map(), commands=[];
  const c=vm.createContext({
    fetch:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(0)}),
    importScripts:()=>{}, onmessage:null, postMessage:()=>{}, Blob, URL,
    location:{href:"https://example.org/engine.js"},
    YaneuraOu_Mini:async()=>({FS:{mkdir(){},writeFile:(p,v)=>writes.set(p,v)},
      addMessageListener(){},postMessage:v=>commands.push(v)})
  });
  vm.runInContext(readFileSync(new URL("../app/engine.js",import.meta.url),"utf8"),c);
  await c.onmessage({data:{init:true,threads:1,book:{sfen:"sample b - 1",priority:"7g7f",base:{move:"2g2f",score:-345}}}});
  assert.match(writes.get("/user_book1.db"),/2g2f none -345 32 1/);
  assert.match(writes.get("/user_book1-000.db"),/7g7f none 0 32 1/);
  assert(commands.includes("setoption name BookEvalBlackLimit value -99999"));
});
