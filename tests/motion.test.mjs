import { test } from "node:test";
import assert from "node:assert/strict";
import { Motion, pose, states, types, situation } from "../app/motion.js";

test("all three profiles supply seven independent poses and nine-rank actors share the rig", () => {
  assert.deepEqual(types, [
    "balance",
    "active",
    "calm",
    "balance",
    "active",
    "calm",
    "active",
    "balance",
  ]);
  const poses = new Set();
  for (const type of new Set(types))
    for (const state of states) {
      const p = pose(type, state, 2, 0.75);
      assert.ok(Object.values(p).every(Number.isFinite));
      poses.add(JSON.stringify(p));
    }
  assert.equal(poses.size, 21);
});
test("CPU state resists jitter, reacts, then resumes the latest position", () => {
  const m = new Motion(1);
  assert.equal(situation(-200, "behind"), "behind");
  assert.equal(situation(-179, "behind"), "even");
  assert.equal(situation(299, "even"), "even");
  m.score(410, 0);
  m.score(0, 300);
  m.sample(850);
  assert.equal(m.base, "even");
  m.score(310, 900);
  m.sample(1600);
  assert.equal(m.base, "ahead");
  m.react("good", 1700);
  m.score(-590, 1900);
  assert.ok(m.sample(2500).tears > 0);
  assert.equal(m.base, "behind");
  m.sample(3410);
  assert.equal(m.event, null);
  m.react("bad", 3500);
  m.react("win", 3600);
  m.react("good", 3700);
  assert.equal(m.sample(4300).fist, 1);
  assert.equal(m.event, "win");
});
