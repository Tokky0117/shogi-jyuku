import test from "node:test";
import assert from "node:assert/strict";
import { Position } from "tsshogi";
import {
  styleFor,
  styleScore,
  withinBudget,
  styledMove,
} from "../app/style-choice.js";
import { opponent } from "../app/search.js";
import { effectType, streak } from "../app/cutin.js";

test("dan node schedules, styles and all-rounder draw", () => {
  for (const [style, ns] of [
    ["best", [3066, 3422, 3989, 4690, 5571, 6700]],
    ["attack", [3465, 3862, 4508, 5284, 6214, 7330]],
    ["defense", [3465, 3862, 4508, 5284, 6214, 7330]],
  ])
    ns.forEach((n, i) =>
      assert.deepEqual(opponent(i + 3, style), { count: 2, go: "nodes " + n }),
    );
  assert.deepEqual(
    Array.from({ length: 7 }, (_, i) => styleFor(i)),
    ["best", "attack", "defense", "best", "attack", "defense", "attack"],
  );
  assert.deepEqual(
    [0, 0.34, 0.97].map((x) => styleFor(7, () => x)),
    ["best", "attack", "defense"],
  );
  assert.deepEqual(opponent(2, "attack"), { count: 4, go: "nodes 550" });
});
test("strict unrounded loss thresholds, symmetry and saturation", () => {
  for (let i = 0; i < 6; i++) {
    const a = 150 - 20 * i;
    assert.equal(withinBudget(i + 3, 0, a), false);
    assert.equal(withinBudget(i + 3, 0, a - 1), true);
    for (let g = 1; g <= 2000; g += 7) {
      assert.equal(withinBudget(i + 3, 900, g), withinBudget(i + 3, -900, g));
      assert.equal(withinBudget(i + 3, 2000, g), withinBudget(i + 3, -6000, g));
    }
  }
});
test("legal second candidate, matched depths and bestmove, no root mutation", () => {
  const p = new Position(),
    orig = p.sfen;
  const rows = ["2g2f", "7g7f"].map((move, i) => ({
    rank: i + 1,
    depth: 10,
    pv: [move],
    unit: "cp",
    score: -i * 80,
  }));
  const pick = (b, style = "attack") =>
    styledMove([rows[0], { ...rows[1], ...b }], "2g2f", 3, style, p);
  assert.equal(pick({}), "7g7f");
  assert.equal(pick({}, "best"), "2g2f");
  for (const change of [
    { score: -150 },
    { score: 0 },
    { bound: true },
    { depth: 9 },
    { pv: ["7g7e"] },
    { unit: "mate" },
    { rank: 1 },
  ])
    assert.equal(pick(change), "2g2f");
  assert.equal(styledMove(rows, "5i6h", 3, "attack", p), "5i6h");
  assert.equal(p.sfen, orig);
  assert.ok(
    styleScore(p, "5i6h", "defense") > styleScore(p, "2g2f", "defense"),
  );
  assert.ok(styleScore(p, "5i6h", "attack") < styleScore(p, "2g2f", "attack"));
});
test("move priorities and head-to-head streaks", () => {
  const g = { level: 3, rival: 3, result: "勝ち" },
    loss = { ...g, result: "負け" };
  assert.equal(
    streak(g, [
      g,
      { ...loss, startPly: 1 },
      { ...loss, level: 4 },
      { ...loss, rival: 2 },
      g,
      loss,
    ]),
    2,
  );
  assert.equal(streak(g, [loss, loss, { ...g, result: "引き分け" }, loss]), -2);
  assert.equal(streak(g, [g, loss]), 0);
  const capture = { capturedPieceType: "pawn" },
    promotion = { ...capture, promote: true };
  assert.deepEqual(
    [
      effectType({}, false),
      effectType(capture, false),
      effectType(promotion, false),
      effectType(promotion, true),
    ],
    ["land", "capture", "promote", "check"],
  );
});
