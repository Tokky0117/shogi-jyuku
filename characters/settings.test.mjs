import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { rivals } from "../app/rivals.js";
import { types as motionTypes } from "../app/motion.js";
import { parseTable,createDefaults,validate,exportSettings,ranks,tendencies,types } from "./settings.mjs";
const table=parseTable(readFileSync(new URL("../REQUIREMENTS.md",import.meta.url),"utf8"));
const initial=createDefaults(rivals,motionTypes,table);
test("eight existing characters and illustrations, six ranks and exact table",()=>{
  assert.equal(initial.characters.length,8);
  assert.equal(initial.illustrations.length,8);
  assert.equal(ranks.length,6);assert.equal(tendencies.length,8);assert.equal(types.length,3);
  assert.deepEqual(initial.characters.map(c=>c.name),rivals.map(r=>r[0]));
  assert.ok(initial.characters.every(c=>c.rank===null&&c.attribute===""));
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
  assert.equal(output.characters.length,8);
  assert.equal(output.characters[0].rank,"六段");
  assert.equal(output.illustrations[1].source,"app/opponents1.webp");
  assert.equal(output.typeTable[0].definitions["冷静型"],"新しい定義");
});
test("invalid imported storage is rejected",()=>{
  const bad=structuredClone(initial);bad.characters[0].rank="3級";assert.throws(()=>validate(bad,initial));
  bad.characters[0].rank=null;bad.characters[0].illustrationId="unknown";assert.throws(()=>validate(bad,initial));
  assert.throws(()=>validate({},initial));
});
