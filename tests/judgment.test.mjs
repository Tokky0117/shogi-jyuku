import { test } from "node:test";
import assert from "node:assert/strict";
import { expected, judge, grade } from "../app/judgment.js";
import { pack, unpack, summary } from "../app/codec.js";
import { Analyst } from "../app/analysis.js";

const line = (score, move = "2g2f", unit = "cp") => ({
  depth: 16,
  score,
  unit,
  pv: [move],
});
function game(a = 0, b = -300) {
  return {
    side: "black",
    moves: ["7g7f"],
    marks: [],
    scores: [
      { ...line(a), stable: true },
      { ...line(b, "3c3d"), stable: true },
    ],
  };
}
test("same numerical loss matters less in won and lost positions", () => {
  assert.equal(expected(0), 50);
  assert.equal(grade(game(0, -300), 1), "悪手");
  assert.equal(grade(game(0, -125), 1), "疑問手");
  assert.equal(grade(game(0, -115), 1), "");
  assert.equal(grade(game(2500, 2200), 1), "");
  assert.equal(grade(game(-2200, -2500), 1), "");
  assert.equal(grade(game(1000, 0), 1), "悪手");
  assert.equal(grade(game(-700, -1700), 1), "悪手");
  assert.equal(judge(game(0, -295), 1).borderline, true);
});
test("use the played variation from the same depth, including as White", () => {
  const g = game();
  g.scores[0].lines = [line(0), line(-30, "7g7f")];
  assert.equal(grade(g, 1), "");
  g.scores[0].lines[1].score = -500;
  g.scores[1].score = 0;
  assert.equal(grade(g, 1), "悪手");
  g.scores[0].lines[1].depth = 14;
  assert.ok(judge(g, 1).pending);
  assert.deepEqual(summary(g).problems, []);
  g.moves.push("8c8d");
  g.side = "white";
  g.scores[1].lines = [line(0, "3c3d"), line(450, "8c8d")];
  assert.equal(grade(g, 2), "悪手");
  assert.deepEqual(summary(g).problems, [1]);
});
test("matching the engine, a forced move or a recapture alone is insufficient", () => {
  const g = game();
  g.moves[0] = "2g2f";
  assert.ok(judge(g, 1).matched);
  assert.equal(grade(g, 1), "");
  const best = g.scores[0];
  best.lines = [line(0), line(-50, "7g7f")];
  assert.equal(grade(g, 1), "");
  best.lines[1].score = -190;
  assert.equal(grade(g, 1), "好手");
  best.stable = false;
  assert.equal(grade(g, 1), "");
  best.stable = true;
  g.moves = ["7g7f", "3c3d", "8h2b+", "3a2b"];
  g.side = "white";
  const capture = line(0, "3a2b");
  g.scores[3] = {
    ...capture,
    stable: true,
    lines: [capture, line(190, "8c8d")],
  };
  assert.equal(grade(g, 4), "");
});
test("insufficient and contradictory searches stay pending", () => {
  const g = game();
  for (const patch of [
    { stable: false },
    { depth: 7 },
    { depth: 23 },
    { bound: true },
    { score: 160 },
  ]) {
    g.scores[1] = { ...game().scores[1], ...patch };
    assert.ok(judge(g, 1).pending);
    assert.deepEqual(summary(g).problems, []);
  }
  delete g.scores[1];
  assert.ok(judge(g, 1).pending);
});
test("mate escape and allowance are distinct, distance alone is neutral", () => {
  const g = game();
  g.scores[0].unit = "mate";
  g.scores[0].score = 5;
  assert.equal(judge(g, 1).reason, "詰みを逃した");
  assert.equal(grade(g, 1), "悪手");
  g.scores[1].unit = "mate";
  g.scores[1].score = 13;
  assert.equal(grade(g, 1), "");
  g.scores[0].unit = "cp";
  g.scores[1].score = -13;
  assert.equal(judge(g, 1).reason, "詰みを許した");
  assert.equal(grade(g, 1), "悪手");
  g.scores[1].stable = false;
  assert.deepEqual(summary(g).problems, []);
});
test("reindex and persist only confirmed homework, reuse the time budget", () => {
  const g = game();
  g.scores[1].stable = false;
  assert.deepEqual(summary(g).problems, []);
  g.scores[1].stable = true;
  g.budgets = [30, 30];
  const out = unpack(pack(g));
  assert.deepEqual(summary(out).problems, [0]);
  out.scores[1].score = 0;
  assert.deepEqual(summary(unpack(pack(out))).problems, []);
  out.scores[1].stable = false;
  const a = new Analyst(out, () => {});
  a.focus(1, true);
  assert.deepEqual(a.jobs, [null, null]);
});
test("a hanging bishop is detected even while close alternatives trade places", () => {
  const g = game();
  g.moves = ["7g7f", "3c3d", "8h5e"];
  g.scores = {};
  const a = new Analyst(g, () => {});
  const jobs = [];
  a.runners = [0, 1].map(() => ({
    stop() {},
    run(pos, opts, done, progress) {
      jobs.push({ done, progress });
    },
  }));
  a.focus(2, true);
  const feed = (job, depth, scores, first, others) => {
    scores.forEach((score, i) => {
      const row = (move) => ({ ...line(score, move), depth: depth + i });
      job.progress([row(first[i]), ...others.map(row)]);
    });
  };
  // Measurements from the shipped engine. The first PV does not converge.
  feed(jobs[0], 20, [113, 88, 102], ["6i7h", "6i7h", "2g2f"], ["5i5h", "1g1f"]);
  a.focus(3, true);
  feed(
    jobs.at(-1),
    15,
    [1551, 1557, 1585],
    ["2b5e", "2b5e", "2b5e"],
    ["8c8d", "4a3b"],
  );
  assert.equal(g.scores[2].stable, false);
  assert.equal(g.scores[3].stable, false);
  assert.equal(grade(g, 3), "悪手");
  assert.deepEqual(summary(unpack(pack(g))).problems, [2]);
  feed(jobs.at(-1), 18, [122], ["2b5e"], ["8c8d", "4a3b"]);
  assert.deepEqual(summary(g).problems, []);
});
