// Scores are recorded from Black's perspective. All comparisons below are
// from the player's perspective, including the position after the move.
export const spread = 2;
export const expected = score => 100 / (1 + Math.exp(-score / 600));
export function symmetricLoss(best, actual) {
  const x = Math.min(Math.abs(best), 2000);
  return expected(x) - expected(x - (best - actual));
}
export const classify = loss => loss < 5 ? "通常手" : loss < 10 ? "疑問手" :
  loss < 20 ? "悪手" : "大悪手";
export const isBad = label => label === "悪手" || label === "大悪手";
const mate = (r) => r?.unit === "mate" || r?.unit === "end";
// Book DB stores raw cp integers; a special/unknown extreme value is not
// proof of mate. Never use it as ordinary cp until its meaning is verified.
export const validBookValue = (r) =>
  r?.unit === "cp" && Number.isInteger(r.score) && Math.abs(r.score) < 30000;
export const validBookSet = (s) => {
  const lines = s?.lines || [];
  return !!s?.book && !s.partial && lines.length > 0 &&
    validBookValue(s) && lines.every(r => validBookValue(r) && r.pv?.[0] && !r.bound) &&
    new Set(lines.map(r => r.pv[0])).size === lines.length &&
    lines[0].score === s.score && lines[0].pv[0] === s.pv?.[0];
};
export const complete = (r) =>
  r?.score != null && Number.isFinite(r.score) && !r.bound &&
  (r.unit === "cp" || (mate(r) && r.score !== 0)) &&
  (!r.book || validBookValue(r));
export const settled = (r) =>
  complete(r) && !r.inherited &&
  (r.unit === "end" || validBookSet(r) ||
   (!r.book && !r.partial && r.stable && r.depth >= 12 && !!r.pv?.[0]));

// Independent inherited position value, never a candidate list for this ply.
// A direct result (or its newest first-PV preview) supersedes the inherited value.
export function positionValue(g, ply) {
  const direct = g.scores[ply];
  const row = direct?.preview || direct;
  if (complete(row) && (!direct?.book || validBookSet(direct)))
    return direct?.preview ? { ...row, partial: true } : row;
  const inherited = g.inherited?.[ply];
  return complete(inherited) ? { ...inherited, inherited: true } : undefined;
}

export function reuseCandidateValue(g, ply) {
  if (ply < 1 || ply > g.moves.length || complete(g.scores[ply]) &&
      (!g.scores[ply].book || validBookSet(g.scores[ply]))) return false;
  const before = g.scores[ply - 1];
  if (!complete(before) || before?.unit === "end" ||
      (before.book && !validBookSet(before))) return false;
  const row = (before.lines || [before]).find(r =>
    r.pv?.[0] === g.moves[ply - 1] && complete(r) && r.depth === before.depth);
  if (!row) return false;
  // A mate distance is relative to the old root. Keep the direction, but do
  // not present that old distance as the new root's exact mate distance.
  const inherited = { unit: row.unit, score: row.unit === "mate" ? Math.sign(row.score) : row.score,
    depth: row.depth, book: !!before.book, stable: !!before.stable };
  g.inherited ??= {};
  if (JSON.stringify(g.inherited[ply]) === JSON.stringify(inherited)) return false;
  g.inherited[ply] = inherited;
  return true;
}

export function judge(g, p) {
  if (p < 1 || p > g.moves.length) return;
  const sign = p % 2 ? 1 : -1;
  const move = g.moves[p - 1],
    before = g.scores[p - 1],
    after = positionValue(g, p);
  const result = {
    matched: before?.pv?.[0] === move,
    pending: true,
    label: "",
  };
  if (before?.partial || (before?.book && !validBookSet(before))) return result;
  if (!complete(before) || before.unit === "end") return result;
  const lines = before.lines?.length ? before.lines : [before];
  const same = lines.find((r) => r.pv?.[0] === move);
  const played = after?.unit === "end" ? after : same || after;
  if (!complete(played)) return result;
  const valid =
    lines.every(
      (r) => complete(r) && !r.bound && r.depth === before.depth && r.pv?.[0],
    ) && new Set(lines.map((r) => r.pv[0])).size === lines.length;
  const final = r => settled(r) || (r?.liveDone && complete(r) && !r.partial);
  const comparable = played === same || final(after);
  // Review can also confirm large losses when scores converge but the PV order varies.
  const scoreReady = r => validBookSet(r) || (r?.scoreStable && r.depth >= 14 &&
    !r.inherited && !r.partial && !r.bound && r.pv?.[0]);
  let ready = valid && final(before) && comparable;
  if (mate(before) || mate(played)) {
    const from = mate(before) ? Math.sign(sign * before.score) : 0;
    const to = mate(played) ? Math.sign(sign * played.score) : 0;
    if (from < to || (mate(before) && !from) || (mate(played) && !to))
      return result;
    // Never use the length of a mating sequence as a centipawn value.
    result.loss = from > to ? 100 : 0;
    if (from > to) {
      result.reason = to === -1 ? "詰みを許した" : "詰みを逃した";
    }
  } else {
    result.loss = symmetricLoss(sign * before.score, sign * played.score);
    if (valid && !same && result.loss >= 15 && scoreReady(before) && scoreReady(after))
      ready = true;
    result.borderline = [5, 10, 20].some(x => Math.abs(x - result.loss) <= 1);
  }
  const candidate = classify(result.loss);
  result.pending = !ready;
  result.candidate = candidate;
  if (ready) result.label = candidate;
  return result;
}
export const loss = (g, p) => judge(g, p)?.loss;
export const grade = (g, p) => judge(g, p)?.label || "";
export function mistakes(g) {
  const points = [];
  for (let p = 1; p <= g.moves.length; p++)
    if (p % 2 === (g.side === "black" ? 1 : 0) && isBad(grade(g, p))) points.push(p - 1);
  return points;
}
