import test from "node:test";
import assert from "node:assert/strict";
import { fresh, defaults, encode, decode, names, fields } from "./settings.mjs";
test("all eight characters retain independent defaults and round-trip", () => {
  const settings = fresh();
  assert.equal(Object.keys(settings).length,8);
  settings[names[0]].x = 20;
  settings[names[0]].mirror = true;
  assert.deepEqual(settings[names[1]],defaults());
  assert.deepEqual(decode(encode(settings)),settings);
});
test("invalid, incomplete or out-of-range imports are rejected", () => {
  for (const key of Object.keys(fields)) {
    const settings = fresh();
    settings[names[0]][key] = fields[key].max+1;
    assert.throws(()=>decode(encode(settings)));
  }
  const missing = fresh();
  delete missing[names[0]];
  assert.throws(()=>decode(encode(missing)));
  assert.throws(()=>decode("{}"));
  assert.throws(()=>decode("invalid json"));
});
