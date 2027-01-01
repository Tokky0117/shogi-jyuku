import { test } from "node:test";
import assert from "node:assert/strict";
import { advice } from "../app/mentor.js";

const row = (score, move = "7g7f", unit = "cp") => ({
  score,
  unit,
  stable: true,
  depth: 15,
  pv: [move],
});
for (const side of ["black", "white"]) {
  const sign = side === "black" ? 1 : -1;
  const p = sign === 1 ? 1 : 2;
  const moves = ["7g7f", "3c3d"];
  const current = (score, unit) => row(sign * score, moves[p % 2], unit);
  const scores = {};
  const game = { side, scores, moves };
  test(side + " mentor: player-relative score and mate priority", () => {
    for (const [value, message] of [
      [1000, "これは勝ち切らないといけないな。"],
      [300, "まだ油断できないな。"],
      [299, "まずまずの局面だな"],
      [-300, "状況が良くないな。"],
      [-1000, "これは厳しいな。"],
    ]) {
      scores[p - 1] = row(value * sign);
      assert.equal(advice(game, p - 1), message);
    }
    scores[p - 1] = row(sign * 3, moves[p - 1], "mate");
    assert.equal(advice(game, p - 1), "詰んでいるな。");
    scores[p] = current(-5, "mate");
    assert.equal(advice(game, p), "詰みが見えていないのか？");
    assert.equal(advice(game, p, true), "しばしお待ちを");
  });
  test(
    side +
      " mentor: direct best move gain, established grades and provisional results",
    () => {
      scores[p - 1] = row(0, moves[p - 1]);
      scores[p] = current(100);
      assert.equal(advice(game, p), "まずまずの局面だな");
      scores[p].inherited = true;
      assert.equal(advice(game, p), "まだ判断は保留だな。");
      scores[p] = current(99);
      assert.equal(advice(game, p), "まずまずの局面だな");
      scores[p - 1] = row(0, "2g2f");
      scores[p] = current(100);
      assert.equal(advice(game, p), "まずまずの局面だな");
      scores[p] = current(-180);
      assert.equal(advice(game, p), "いまいちな手だな。");
      scores[p] = current(-600);
      assert.equal(advice(game, p), "甘えた手だな。");
      scores[p].preview = current(-900);
      assert.equal(advice(game, p), "まだ判断は保留だな。");
    },
  );
}
