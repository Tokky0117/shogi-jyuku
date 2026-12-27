import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { rivals } from "../app/rivals.js";
import { types as motionTypes } from "../app/motion.js";
import { parseTable,createDefaults,validate,exportSettings,migrateLegacy,ranks,tendencies,types } from "./settings.mjs";
const table=parseTable(readFileSync(new URL("../REQUIREMENTS.md",import.meta.url),"utf8"));
const registered=JSON.parse(readFileSync(new URL("./registered.json",import.meta.url),"utf8"));
const initial=createDefaults(rivals,motionTypes,table,registered);
test("28 characters and illustrations, six ranks and exact table",()=>{
  assert.equal(initial.characters.length,28);
  assert.equal(initial.illustrations.length,28);
  assert.equal(ranks.length,6);assert.equal(tendencies.length,8);assert.equal(types.length,3);
  assert.deepEqual(initial.characters.slice(0,8).map(c=>c.name),rivals.map(r=>r[0]));
  assert.ok(initial.characters.slice(0,8).every(c=>c.rank===null&&c.attribute===""));
  assert.equal(table.length,10);
  assert.equal(table[1].definitions["冷静型"],"苦慮・顎に手を添え、眉間にしわを寄せる");
  assert.equal(table[9].definitions["バランス型"],"祝福・嬉しそうに拍手する");
});
test("edited settings persist and export all characters, artwork and table",()=>{
  const edited=structuredClone(initial);
  Object.assign(edited.characters[0],{name:"別名",attribute:"属性",rank:"六段",tendency:tendencies[6],type:types[0],illustrationId:initial.illustrations[1].id});
  edited.table[0].definitions["冷静型"]="新しい定義";
  const saved=validate(JSON.parse(JSON.stringify(edited)),initial);
  assert.deepEqual(saved,edited);
  const output=JSON.parse(exportSettings(saved));
  assert.equal(output.characters.length,28);
  assert.equal(output.characters[0].rank,"六段");
  assert.equal(output.illustrations[1].source,"app/opponents1.webp");
  assert.equal(output.typeTable[0].definitions["冷静型"],"新しい定義");
});
test("invalid imported storage is rejected",()=>{
  const bad=structuredClone(initial);bad.characters[0].rank="3級";assert.throws(()=>validate(bad,initial));
  bad.characters[0].rank=null;bad.characters[0].illustrationId="unknown";assert.throws(()=>validate(bad,initial));
  assert.throws(()=>validate({},initial));
});

test("all new supplied profiles have unique full-body pictures and exact registration fields",()=>{
  assert.equal(registered.length,20);
  for (const [key,name,title,rank,gender,race,personality,motif] of registered) {
    const c=initial.characters.find(c=>c.id==="character-"+key);
    assert.equal(c.name,name);assert.equal(c.rank,rank);assert.equal(c.attribute,[title,gender,race].join(" / "));
    assert.equal(c.type,personality+"型");assert.equal(c.tendency,null);assert.ok(c.notes.includes(motif));
    const image=initial.illustrations.find(i=>i.id===c.illustrationId);
    assert.equal(image.kind,"full-body");assert.ok(readFileSync(new URL(image.file,import.meta.url)).length>0);
  }
  assert.equal(new Set(initial.illustrations.map(i=>i.id)).size,28);
});
test("v0.2 edits and table migrate without dropping new registered characters",()=>{
  const old=createDefaults(rivals,motionTypes,structuredClone(table));
  old.version=2;old.characters.forEach(c=>delete c.notes);
  old.characters[0].name="保存済みの名前";
  old.table[0].definitions["冷静型"]="保存済みの型";
  const result=migrateLegacy(old,initial);
  assert.equal(result.characters.length,28);
  assert.equal(result.characters[0].name,"保存済みの名前");
  assert.equal(result.characters[8].name,"ハヤト");
  assert.equal(result.table[0].definitions["冷静型"],"保存済みの型");
});
