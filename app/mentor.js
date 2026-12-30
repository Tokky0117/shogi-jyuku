import { grade, settled } from "./judgment.js";
export function advice(g, ply, busy = false) {
  if (busy) return "しばしお待ちを";
  const current = g.scores[ply];
  if (current?.preview || !settled(current)) return "まだ判断は保留だな。";
  if (current.unit === "end") return current.text || "終局だな。";
  const sign = g.side === "black" ? 1 : -1;
  const mine = (ply % 2 === 0) === (sign === 1);
  const score = current.score * sign;
  if (current.unit === "mate") {
    if (mine && score > 0) return "詰んでいるな。";
    if (!mine && score < 0 && ply) return "詰みが見えていないのか？";
    return score > 0 ? "こちらに詰み筋があるな。" : "相手に詰み筋があるな。";
  }
  if (!mine && ply > 0) {
    const before = g.scores[ply - 1];
    if (
      settled(before) &&
      !before.preview &&
      before.unit === "cp" &&
      before.pv?.[0] === g.moves[ply - 1] &&
      score - sign * before.score >= 100
    )
      return "悪くない手だな。";
    const judgment = grade(g, ply);
    if (judgment === "悪手") return "甘えた手だな。";
    if (judgment === "疑問手") return "いまいちな手だな。";
  }
  if (score >= 1000) return "これは勝ち切らないといけないな。";
  if (score >= 300) return "まだ油断できないな。";
  if (score <= -1000) return "これは厳しいな。";
  if (score <= -300) return "状況が良くないな。";
  return "まずまずの局面だな";
}
