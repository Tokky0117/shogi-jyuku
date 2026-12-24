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
  m.sample(4699);
  assert.equal(m.event, "good");
  m.sample(4700);
  assert.equal(m.event, null);
  m.react("bad", 4800);
  m.react("win", 4900);
  m.react("good", 5000);
  assert.equal(m.sample(5600).fist, 1);
  assert.equal(m.event, "win");
});
test("three-second reactions settle back into the current stance for all profiles", () => {
  for (const id of [0, 1, 2])
    for (const event of ["good", "bad"]) {
      const m = new Motion(id);
      m.react(event, 0);
      const samples = [];
      for (let ms = 0; ms < 3000; ms += 40) {
        const p = m.sample(ms);
        assert.ok(Object.values(p).every(Number.isFinite));
        samples.push(p.y);
      }
      assert.ok(Math.max(...samples) - Math.min(...samples) > 7);
      assert.equal(m.event, event);
      assert.deepEqual(m.sample(3000), pose(types[id], "even", 3, 0));
      assert.equal(m.event, null);
    }
});
test("one-shot preview tracks return to the moving base for all 36 combinations", () => {
  for (const id of [0, 1, 2])
    for (const state of states.slice(0, 3))
      for (const event of states.slice(3)) {
        const m = new Motion(id);
        m.base = m.candidate = state;
        const start = m.sample(1200);
        m.react(event, 1200, true);
        assert.deepEqual(m.sample(1200), start);
        const near = m.sample(4199);
        const finish = m.sample(4200);
        assert.deepEqual(finish, pose(types[id], state, 4.2, 0));
        for (const k in near) assert.ok(Math.abs(near[k] - finish[k]) < 0.1);
        assert.equal(m.event, null);
        m.react(event, 4300, true);
        const prior = m.sample(4950);
        m.react("good", 4950, true);
        assert.deepEqual(m.sample(4950), prior);
      }
});
