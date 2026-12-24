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
    problems: mistakes(g),
  };
}
// Each move takes two bytes. Preserve signed evaluations, mate type, depth,
// convergence state and variable-length lines without duplicating positions.
export function pack(g) {
  const { moves, marks, scores, drafts, budgets, ...meta } = g;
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
    words.push(lines.length + (s.stable ? 8 : 0) + (s.scoreStable ? 16 : 0));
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
  return {
    ...meta,
    version: 2,
    budgets: Uint8Array.from(budgets || []),
    moves: Uint16Array.from(moves, encodeMove),
    marks: new Uint32Array(marks),
    analysis: new Uint16Array(words),
  };
}
export function unpack(raw) {
  if (!raw || raw.version !== 2) return normalize(raw);
  const { version, analysis: a, moves, marks, budgets, ...meta } = raw;
  const scores = {};
  let at = 0;
  for (let p = 0; p <= moves.length; p++) {
    const flag = a[at++];
    if (!flag) continue;
    if (flag >= 100) {
      scores[p] = {
        unit: "end",
        text: meta.reason,
        score: flag === 100 ? 1 : -1,
      };
      continue;
    }
    const lines = [];
    for (let i = 0; i < (flag & 7); i++) {
      const h = a[at++],
        score = a[at++] | (a[at++] << 16);
      const pv = Array.from(a.subarray(at, at + (h & 15)), decodeMove);
      at += pv.length;
      lines.push({ depth: h >> 5, unit: h & 16 ? "mate" : "cp", score, pv });
    }
    scores[p] = { ...lines[0], lines, stable: !!(flag & 8) };
    if (flag & 16) scores[p].scoreStable = true;
  }
  return {
    ...meta,
    scores,
    budgets: Array.from(budgets || []),
    marks: Array.from(marks),
    moves: Array.from(moves, decodeMove),
  };
}
