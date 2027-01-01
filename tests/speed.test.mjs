import {test} from "node:test";
import assert from "node:assert/strict";
import {Position} from "tsshogi";
import {bookKey, rotateMove, candidates, hasBookPosition, lookup} from "../app/books.js";
import {pack, unpack, encodeMove} from "../app/codec.js";
import {Analyst, grade} from "../app/analysis.js";
import {canReuse, parseInfo, threadCount, Search} from "../app/search.js";

test("only the exact first continuation can keep the search", () => {
  const position = "position startpos moves 7g7f", best = "3c3d";
  assert(canReuse({position, best}, position+" "+best));
  assert(canReuse({position:"position startpos",best:"7g7f"},position));
  for (const suffix of ["", " 8c8d", " 3c3d 2g2f", " 3c3d+"])
    assert(!canReuse({position, best},position+suffix));
  assert.deepEqual([1,2,3,4,5,6,8].map(c=>threadCount(c,false)),[1,1,1,2,2,4,4]);
  assert.equal(threadCount(5,true),4);
  assert(parseInfo("info depth 13 multipv 1 score cp -465 upperbound nodes 10 pv P*7b").bound);
});
test("signed 24-bit scores, missing slots and reverse-color book hits",()=>{
  const p = new Position();
  p.doMove(p.createMoveByUSI("7g7f"));
  assert.equal(bookKey(p.sfen),"lnsgkgsnl/1r5b1/pppppp1pp/6p2/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b -");
  assert.equal(bookKey("1+p7/9/9/9/9/9/9/9/9 w R12P2bg3p 42"),"9/9/9/9/9/9/9/9/7+P1 b 2BG3Pr12p");
  assert.equal(rotateMove("P*7b"),"P*3h");
  assert.equal(rotateMove("8h2b+"),"2b8h+");
  const bytes = new Uint8Array(23).fill(255);
  const view = new DataView(bytes.buffer);
  view.setBigUint64(0,7n);
  for(const [i,usi,v] of [[8,"2g2f",99979],[13,"6i7h",-99998]]){
    view.setUint16(i,encodeMove(usi));
    view.setInt8(i+2,v>>16); view.setUint16(i+3,v);
  }
  assert.deepEqual(candidates(view,7n,p).map(r=>[r.pv[0],r.score]),[["8c8d",99979],["4a3b",-99998]]);
  assert.deepEqual(candidates(view,8n,p),[]);
});
test("first PV changes immediately without mixing depths after book miss",async()=>{
  const g={moves:["7g7f"],scores:{},marks:[],side:"white"};
  const rows = depth => ["8c8d","4a3b","9c9d"].map((usi,i)=>({pv:[usi],unit:"cp",score:-44-i,depth}));
  const a=new Analyst(g,()=>{},{book:async()=>[]});
  let feed;
  a.runners=[{stop(){},run(p,o,d,progress){feed=progress}},{stop(){},run(){}}];
  a.focus(1,true);
  await Promise.resolve();
  assert.equal(g.scores[1], undefined);
  assert.equal(grade(g,1),"");
  feed(rows(12));
  const next=rows(13);next[0].score=511;
  feed(next.slice(0,1));
  const current=unpack(pack(g)).scores[1];
  assert.equal(current.preview.score,-511);
  assert.deepEqual(current.lines.map(r=>r.score),[44,45,46]);
  assert(current.lines.every(r=>r.depth===12));
  feed([{...next[0],score:2000,bound:true}]);
  assert.equal(g.scores[1].preview.score,-511);
  feed(next);
  assert.equal(g.scores[1].preview,undefined);
  assert.equal(g.scores[1].score,-511);
  assert.deepEqual(unpack(pack(g)).scores[1],g.scores[1]);
  a.pause();
});
test("parallel startup failure retries with one thread, then resets on deviation",t=>{
  const workers=[];
  globalThis.crossOriginIsolated=true;
  globalThis.Worker=class {
    sent=[];
    constructor(){workers.push(this)}
    postMessage(m){this.sent.push(m)}
    terminate(){this.dead=true}
    emit(data){this.onmessage({data})}
  };
  const s=new Search();
  t.after(()=>{s.dispose(); delete globalThis.Worker; delete globalThis.crossOriginIsolated});
  const run=(p)=>s.run(p,{analysis:true,count:3,threads:4},()=>{},null,()=>assert.fail("search failed"));
  run("position startpos");
  assert.equal(workers[0].sent[0].threads,4);
  workers[0].emit("error startup");
  const w=workers[1];
  assert.equal(w.sent[0].threads,1);
  w.emit("readyok");
  w.emit("info depth 12 multipv 1 score cp 22 nodes 100 pv 7g7f");
  w.emit("bestmove 7g7f");
  run("position startpos moves 2g2f");
  assert.deepEqual(w.sent.at(-1),["isready","usinewgame"]);
  assert.equal(workers.length,2);
});

test("book membership is independent of candidate availability and uses the normalized position", async t=>{
  const p=new Position();
  p.doMove(p.createMoveByUSI("7g7f"));
  const digest=new DataView(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(bookKey(p.sfen))));
  const bytes=new Uint8Array(23).fill(255);
  const view=new DataView(bytes.buffer);
  view.setBigUint64(0,digest.getBigUint64(0));
  const original=globalThis.fetch;
  t.after(()=>{globalThis.fetch=original});
  globalThis.fetch=async()=>new Response(bytes);
  assert.equal(await hasBookPosition(p.sfen),true);
  assert.deepEqual(await lookup(p),[]);
  assert.equal(await hasBookPosition(new Position().sfen),false);
});

test("CPU deadline with no legal PV extends until candidate arrives, then stops", async t => {
  const workers = [];
  globalThis.Worker = class {
    constructor(){ workers.push(this); }
    postMessage(m){ this.sent = m; }
    terminate(){ this.dead = true; }
    emit(data){ this.onmessage({data}); }
  };
  const s = new Search();
  t.after(() => {s.dispose(); delete globalThis.Worker;});
  let result;
  const done = new Promise(resolve => {
    s.run("position startpos", {count:1,go:"nodes 100",hardLimit:150,acceptMove:m=>m==="7g7f"}, (rows,move)=>{result=move;resolve();}, null, ()=>{result="failure";resolve();}, 20);
  });
  const w=workers[0];
  w.emit("readyok");
  assert.equal(w.sent.at(-1),"go nodes 100");
  w.emit("info depth 1 multipv 1 score cp 50 nodes 1 pv 9a9i");
  await new Promise(resolve=>setTimeout(resolve,35));
  assert.equal(w.dead,undefined);
  w.emit("info depth 2 multipv 1 score cp 50 nodes 10 pv 7g7f");
  await done;
  assert.equal(result,"7g7f");
  assert.equal(w.dead,true);
});

test("CPU hard deadline ends a search without valid candidates", async t => {
  globalThis.Worker = class {postMessage(){} terminate(){this.dead=true;}};
  const s = new Search();
  t.after(()=>{s.dispose();delete globalThis.Worker;});
  const outcome = await new Promise(resolve=>{
    s.run("position startpos",{count:1,go:"infinite",hardLimit:45},()=>resolve("move"),null,()=>resolve("failed"),10);
  });
  assert.equal(outcome,"failed");
  assert.equal(s.state,"off");
});

test("CPU keeps one engine across two plies, isolates book and interrupted searches", t => {
  const workers = [];
  globalThis.Worker = class {
    sent = [];
    constructor() { workers.push(this); }
    postMessage(m) { this.sent.push(m); }
    terminate() { this.dead = true; }
    emit(data) { this.onmessage({data}); }
  };
  const s = new Search(), moves = [];
  t.after(() => {s.dispose(); delete globalThis.Worker;});
  const run = (suffix, book) => s.run("position startpos" + suffix,
    {count: book ? 1 : 2, go: "nodes 3066", book},
    (_, m) => moves.push(m), null, assert.fail);
  run("");
  const w = workers[0];
  w.emit("readyok");
  w.emit("bestmove 7g7f");
  run(" moves 2g2f 8c8d");
  assert.equal(workers.length, 1);
  assert.deepEqual(w.sent[2], ["setoption name MultiPV value 2",
    "position startpos moves 2g2f 8c8d", "go nodes 3066"]);
  w.emit("bestmove 2f2e");
  run(" moves 7g7f 3c3d");
  assert.deepEqual(w.sent.at(-1), ["isready","usinewgame"]);
  w.emit("readyok");
  w.emit("bestmove 2g2f");
  run(" moves 7g7f 3c3d 2g2f 8c8d", {base:{move:"2f2e"}});
  assert.equal(w.sent.at(-2).configureBook.base.move,"2f2e");
  w.emit("readyok");
  w.emit("bestmove 2f2e");
  run(" moves 7g7f 3c3d 2g2f 8c8d 2f2e 8d8e");
  assert.equal(w.sent.at(-2).configureBook,null);
  w.emit("readyok");
  s.stop();
  w.emit("bestmove 7i7h");
  assert.equal(workers.length,1);
  assert.ok(w.dead);
  assert.deepEqual(moves, ["7g7f","2f2e","2g2f","2f2e"]);
});

test("initialization is serialized through readyok and cancelled slots are skipped", t => {
  const workers=[];
  globalThis.Worker=class{
    constructor(){workers.push(this)}
    postMessage(){}
    terminate(){}
  };
  const lanes=[new Search(),new Search(),new Search()];
  t.after(()=>{ lanes.forEach(s=>s.dispose()); delete globalThis.Worker; });
  lanes.forEach(s=>s.warm());
  assert.equal(workers.length,1);
  lanes[1].dispose();
  workers[0].onmessage({data:"readyok"});
  assert.equal(workers.length,2);
  workers[1].onmessage({data:"readyok"});
  assert.deepEqual(lanes.map(s=>s.state),["idle","off","idle"]);
});
