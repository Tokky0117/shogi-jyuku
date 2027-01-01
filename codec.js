import { mistakes } from "./judgment.js";
const drops = "PLNSGBR",
  ranks = "abcdefghi";
const sq = (s) => (Number(s[0]) - 1) * 9 + ranks.indexOf(s[1]);
const square = (n) => String(1 + Math.floor(n / 9)) + ranks[n % 9];
export function encodeMove(s) {
  const from = s[1] === "*" ? 81 + drops.indexOf(s[0]) : sq(s);
  return from * 81 + sq(s.slice(2)) + (s.endsWith("+") ? 8192 : 0);
}
export function decodeMove(n) {
  const from = Math.floor((n % 8192) / 81);
  return (
    (from >= 81 ? drops[from - 81] + "*" : square(from)) +
    square((n % 8192) % 81) +
    (n >= 8192 ? "+" : "")
  );
}
export function normalize(g) {
  if (!g) return;
  g.scores = { ...g.drafts, ...g.scores };
  delete g.drafts;
  g.marks ??= [];
  return g;
}
export function summary(g) {
  const { id, started, finished, level, side, book, rival, result, reason } = g;
  return {
    id,
    started,
    finished,
    level,
    side,
    book,
    rival,
    result,
    reason,
    length: g.moves.length,
    judgmentRevision: 5,
    problems: mistakes(g).filter(p => p >= (g.startPly ?? 0)),
    marks: [...new Set(g.marks || [])].sort((a,b)=>a-b),
    ...(g.startPly == null ? {} : {startPly:g.startPly}),
  };
}
// Each move takes two bytes. Preserve signed evaluations, mate type, depth,
// convergence state and variable-length lines without duplicating positions.
export function pack(g) {
  const { moves, marks, scores, drafts, budgets, inherited, ...meta } = g;
  const words = [];
  for (let ply = 0; ply <= moves.length; ply++) {
    const s = scores[ply];
    if (!s) {
      words.push(0);
      continue;
    }
    if (s.unit === "end") {
      words.push(s.score > 0 ? 100 : 101);
      continue;
    }
    const lines = [s, ...(s.lines?.slice(1) || [])];
    // Bits 5 and 6 mark a separate leading preview and a book entry.
    // 100/101 remain reserved for end positions.
    words.push(lines.length | (s.liveDone ? 256 : 0) | (s.stable ? 8 : 0) | (s.scoreStable ? 16 : 0) |
      (s.preview ? 32 : 0) | (s.book ? 64 : 0) | (s.partial ? 128 : 0));
    if (s.preview) lines.unshift(s.preview);
    for (const l of lines) {
      const pv = (l.pv || []).slice(0, 8);
      words.push(
        (l.depth || 0) * 32 + (l.unit === "mate" ? 16 : 0) + pv.length,
        l.score & 65535,
        l.score >> 16,
        ...pv.map(encodeMove),
      );
    }
  }
  const inheritedWords = [];
  for (const [p, r] of Object.entries(inherited || {}))
    inheritedWords.push(+p, r.score, r.depth, (r.unit === "mate" ? 1 : 0) | (r.book ? 2 : 0) | (r.stable ? 4 : 0));
  return {
    ...meta,
    version: 2,
    analysisRevision: 4,
    ...(inheritedWords.length ? { inheritedValues: Int32Array.from(inheritedWords) } : {}),
    budgets: Uint8Array.from(budgets || []),
    moves: Uint16Array.from(moves, encodeMove),
    marks: new Uint32Array(marks),
    analysis: new Uint16Array(words),
  };
}
export function unpack(raw) {
  if (!raw || raw.version !== 2) return normalize(raw);
  const { version, analysis: a, moves, marks, budgets, inheritedValues, ...meta } = raw;
  const scores = {};
  let at = 0;
  for (let p = 0; p <= moves.length; p++) {
    const flag = a[at++];
    if (!flag) continue;
    if (flag === 100 || flag === 101) {
      scores[p] = {
        unit: "end",
        text: meta.reason,
        score: flag === 100 ? 1 : -1,
      };
      continue;
    }
    const lines = [];
    for (let i = 0; i < (flag & 7) + ((flag & 32) ? 1 : 0); i++) {
      const h = a[at++],
        score = a[at++] | (a[at++] << 16);
      const pv = Array.from(a.subarray(at, at + (h & 15)), decodeMove);
      at += pv.length;
      lines.push({ depth: h >> 5, unit: h & 16 ? "mate" : "cp", score, pv });
    }
    const preview = flag & 32 ? lines.shift() : null;
    scores[p] = { ...lines[0], lines, stable: !!(flag & 8) };
    if (preview) scores[p].preview = preview;
    if (flag & 64) scores[p].book = true;
    if (flag & 256) scores[p].liveDone = true;
    if (flag & 128) scores[p].partial = true;
    if (flag & 16) scores[p].scoreStable = true;
  }
  const inherited = {};
  for (let i = 0; i + 3 < (inheritedValues?.length || 0); i += 4) {
    const [ply, score, depth, flags] = inheritedValues.subarray(i, i + 4);
    inherited[ply] = { score, depth, unit: flags & 1 ? "mate" : "cp", book: !!(flags & 2), stable: !!(flags & 4) };
  }
  return {
    ...meta,
    scores,
    ...(Object.keys(inherited).length ? { inherited } : {}),
    // Revisit time-limited records from before first-PV previews.
    budgets: Array.from(budgets || [], (v, i) =>
      meta.analysisRevision >= 3 || scores[i]?.stable ? v : 0),
    marks: Array.from(marks),
    moves: Array.from(moves, decodeMove),
  };
}
