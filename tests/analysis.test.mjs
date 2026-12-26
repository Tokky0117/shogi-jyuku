import { test } from "node:test";
import assert from "node:assert/strict";
import { Analyst, Stability, grade, loss } from "../app/analysis.js";
import { encodeMove, decodeMove, pack, unpack, summary } from "../app/codec.js";
import { strategies, strategyMove } from "../app/strategies.js";
import { rivals, opening } from "../app/rivals.js";
import { Position } from "tsshogi";

const row = (score, depth = 15, pv = ["9g9f"]) => ({
  score,
  unit: "cp",
  depth,
  pv,
});
const set = (depth, score, order = ["7g7f", "2g2f", "6i7h"]) =>
  order.map((m, i) => row(score - i, depth, [m]));
function fixture() {
  return {
    id: "sample",
    side: "black",
    marks: [0, 4],
    moves: ["7g7f", "3c3d", "2g2f", "8c8d", "2f2e", "8d8e"],
    scores: [100, -240, -50, -730, 100, -10, -150].reduce(
      (s, x, i) => ({ ...s, [i]: row(x) }),
      {},
    ),
  };
}
function mock(game) {
  const a = new Analyst(game, () => {});
  a.runners = [0, 1].map(() => ({
    stop() {
      this.current = null;
    },
    run(position, o, done, progress, fail, limit) {
      this.current = { position, done, progress, limit };
    },
  }));
  return a;
}
test("nine points, consecutive depths, second and third may swap", () => {
  const t = new Stability();
  assert.equal(t.accept(set(12, 50)), false);
  assert.equal(t.accept(set(12, 50)), false);
  assert.equal(t.accept(set(13, 59)), false);
  assert.equal(t.accept(set(14, 52, ["7g7f", "6i7h", "2g2f"])), true);
  assert.equal(t.accept(set(15, 49)), false);
  assert.equal(t.accept(set(16, 51, ["2g2f", "7g7f", "6i7h"])), false);
  assert.equal(t.accept(set(18, 49)), false);
  assert.equal(t.accept(set(19, 49)), false);
  const rows = set(20, 49);
  rows[2].bound = true;
  assert.equal(t.accept(rows), false);
  assert.equal(t.accept([row(30)]), false);
});
test("interrupt, persist provisional, reject stale work, promote urgent positions", () => {
  const g = fixture();
  g.marks = [];
  g.scores = {};
  g.moves = [];
  const a = mock(g);
  a.focus(0, false);
  const old = a.runners[0].current;
  assert(old.limit <= 5000 && old.limit > 4900);
  old.progress(set(12, 53));
  g.moves.push("7g7f");
  g.marks = [0];
  a.focus(1, false);
  old.done(set(18, -1000));
  assert.equal(g.scores[0].score, 53);
  assert.equal(a.jobs[1].ply, 0);
  assert(a.runners[1].current.limit <= 30000 && a.runners[1].current.limit > 29900);
  const runner = a.runners[0].current;
  for (let d = 12; d <= 14; d++) runner.progress(set(d, 35));
  assert.equal(g.scores[1].score, -35);
  assert.equal(g.scores[1].stable, true);
  assert.equal(a.jobs[0], null);
});
test("review runs two distinct positions, worst loss first, and cancels immediately", () => {
  const a = mock(fixture());
  a.focus(6, true);
  assert.deepEqual(
    a.jobs.map((j) => j.ply),
    [6, 2],
  );
  assert.deepEqual(
    a.jobs.map((j) => j.seconds),
    [30, 30],
  );
  const prev = a.runners[0].current;
  a.focus(2, true);
  prev.done(set(12, 500));
  assert.deepEqual(
    a.jobs.map((j) => j.ply),
    [2, 3],
  );
  assert.equal(a.g.scores[6].score, -150);
  a.runners[0].current.done(set(15, 45));
  assert.equal(a.g.scores[2].stable, false);
  a.focus(5, true);
  a.focus(2, true);
  assert.equal(a.jobs[0], null);
  a.pause();
  assert.deepEqual(a.jobs, [null, null]);
});
test("only human mistakes become homework, before the move, also as white", () => {
  const g = fixture();
  assert.deepEqual(summary(g).problems, []);
  for (const s of Object.values(g.scores)) s.stable = true;
  assert.deepEqual(summary(g).problems, [0, 2]);
  assert.equal(grade(g, 1), "悪手");
  g.side = "white";
  assert.equal(Math.round(loss(g, 4)), 31);
  assert.deepEqual(summary(g).problems, [3]);
  g.scores[3].pv = [g.moves[3]];
  assert.deepEqual(summary(g).problems, []);
});
test("binary round trip including signed scores, mate, promotions and drops", () => {
  for (const s of [
    "9a1i+",
    "1i9a",
    "P*3d",
    "L*1f",
    "N*2d",
    "S*7h",
    "B*9b",
    "R*8a",
    "G*5c",
  ])
    assert.equal(decodeMove(encodeMove(s)), s);
  const g = fixture();
  g.scores = {
    1: { ...row(-7), unit: "mate" },
    2: {
      ...row(-74000),
      lines: [row(-74000), row(1245, 16, ["2b8h+", "P*2b"])],
      stable: true,
    },
    6: { unit: "end", score: -1, text: "詰み" },
  };
  g.reason = "詰み";
  const packed = pack(g),
    out = unpack(packed);
  assert.equal(packed.moves.byteLength, g.moves.length * 2);
  assert.deepEqual(out.moves, g.moves);
  assert.deepEqual(out.marks, g.marks);
  assert.equal(out.scores[1].score, -7);
  assert.equal(out.scores[1].unit, "mate");
  assert.deepEqual(out.scores[2], g.scores[2]);
  assert.deepEqual(out.scores[6], g.scores[6]);
  assert.equal(out.scores[4], undefined);
  const old = { ...g, drafts: { 0: row(55) } };
  assert.equal(unpack(old).scores[0].score, 55);
});
test("all opening lines legal for both sides, eight opponents", () => {
  assert.equal(rivals.length, 8);
  for (const id in strategies) {
    const p = new Position();
    for (let i = 0; i < 20; i++) {
      const u = strategyMove(id, p.sfen);
      if (!u) {
        assert(i > 0);
        break;
      }
      assert(p.doMove(p.createMoveByUSI(u)));
    }
  }
  rivals.forEach(([, , s], i) =>
    s ? assert.equal(opening(i), s) : assert(strategies[opening(i)]),
  );
});
