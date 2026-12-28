import { test } from "node:test";
import assert from "node:assert/strict";
import {
  results,
  tally,
  materials,
  periodStart,
  lost500,
} from "../app/results.js";
import { summary, pack, unpack } from "../app/codec.js";
test("each material has two opponents", () => {
  for (const skin of ["hinoki", "kaya", "marble", "lacquer"])
    assert.equal(materials.filter((x) => x === skin).length, 2);
});
test("graph compares unclamped values, both sides and the exact 500 point boundary", () => {
  assert.ok(lost500(3000, 2500, 1));
  assert.ok(lost500(-3000, -2500, 2));
  assert.ok(!lost500(500, 1, 1));
  assert.ok(!lost500(800, -40, 2));
  assert.ok(!lost500(null, 500, 2));
});
test("periods use local calendar months and include the boundary", () => {
  const now = new Date(2024, 4, 31, 10);
  const start = periodStart(3, now);
  assert.equal(start, +new Date(2024, 1, 29));
  assert.equal(periodStart(12, new Date(2024, 1, 29)), +new Date(2023, 1, 28));
  const game = { level: 3, result: "勝ち", id: "a", finished: start - 1 };
  const rows = [
    game,
    { ...game, finished: start, id: "b", result: "負け" },
    { ...game, startPly: 0, finished: start + 1, id: "c" },
  ];
  assert.equal(results([game], 0, now).rating, 1516);
  const a = results(rows, 3, now);
  assert.equal(a.games.length, 1);
  assert.equal(a.rate, "0%");
  assert.equal(a.change, a.rating - 1516);
  assert.equal(results(rows, 12, now).rating, a.rating);
  assert.equal(results(rows, 0, now).rate, "50%");
  assert.equal(tally([{ result: "引き分け" }]).rate, "—");
});
test("practice origin and sorted marks survive storage, including a start on ply zero", () => {
  for (const startPly of [0, 1]) {
    const g = {
      id: "practice",
      moves: ["7g7f"],
      marks: [1, 0],
      startPly,
      scores: {},
    };
    const saved = summary(unpack(pack(g)));
    assert.equal(saved.startPly, startPly);
    assert.deepEqual(saved.marks, [0, 1]);
  }
});
