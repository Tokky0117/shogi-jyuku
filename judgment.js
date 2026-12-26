// Scores are recorded from Black's perspective. All comparisons below are
// from the player's perspective, including the position after the move.
export const spread = 2;
const k = 600,
  questionable = 5,
  bad = 12,
  near = 1,
  gap = 5;
export const expected = (score) => 100 / (1 + Math.exp(-score / k));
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

// Exclude recaptures, but allow capturing a piece just advanced or dropped.
function recapture(moves, p) {
  if (p < 2) return false;
  const previous = moves[p - 2],
    to = moves[p - 1].slice(2, 4);
  if (previous[1] === "*" || previous.slice(2, 4) !== to) return false;
  for (let j = p - 3; j >= 0; j--) {
    if (moves[j].slice(2, 4) === to) return true;
    if (moves[j].slice(0, 2) === to) return false;
  }
  return "acgi".includes(to[1]) || /^[28][bh]$/.test(to);
}

export function judge(g, p) {
  if (p < 1 || p > g.moves.length || p % 2 !== (g.side === "black" ? 1 : 0))
    return;
  const sign = g.side === "black" ? 1 : -1;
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
  const withinDepth = !!(before.book || after?.book || Math.abs(before.depth - after?.depth) <= 6);
  const comparable =
    played === same ||
    (settled(after) && (after.unit === "end" || withinDepth));
  let ready = valid && settled(before) && comparable;
  const points = (r) => expected(sign * r.score);
  let candidate = "";
  if (mate(before) || mate(played)) {
    const from = mate(before) ? Math.sign(sign * before.score) : 0;
    const to = mate(played) ? Math.sign(sign * played.score) : 0;
    if (from < to || (mate(before) && !from) || (mate(played) && !to))
      return result;
    // Never use the length of a mating sequence as a centipawn value.
    result.loss = from > to ? 100 : 0;
    if (from > to) {
      candidate = "悪手";
      result.reason = to === -1 ? "詰みを許した" : "詰みを逃した";
    }
  } else {
    const delta = (result.loss = points(before) - points(played));
    if (delta < -3) return result;
    // Even the most conservative combination across the two windows
    // clears the bad-move threshold by the full boundary margin.
    if (
      !same &&
      valid &&
      withinDepth &&
      delta >= bad + 2 * spread + near &&
      [before, after].every(
        (r) => r && !r.inherited && (validBookSet(r) ||
          (r.scoreStable && !r.bound && r.depth >= 14 && r.pv?.[0])),
      )
    )
      ready = true;
    const second = lines[1];
    const lead = second?.unit === "cp" ? points(before) - points(second) : 0;
    result.borderline =
      [questionable, bad].some((x) => Math.abs(x - delta) <= near) ||
      (!!second && Math.abs(lead - gap) <= near && delta <= near);
    if (delta >= bad) candidate = "悪手";
    else if (delta >= questionable) candidate = "疑問手";
    else if (
      Math.abs(delta) <= near &&
      second &&
      lead >= gap &&
      !recapture(g.moves, p)
    )
      candidate = "好手";
  }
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
    if (grade(g, p) === "悪手") points.push(p - 1);
  return points;
}
