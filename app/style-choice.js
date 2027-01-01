import { Square, reverseColor } from "tsshogi";
const styles = ["best", "attack", "defense"];
export function styleFor(id, random = Math.random) {
  return id === 7
    ? styles[Math.floor(random() * 3)]
    : (["best", "attack", "defense", "best", "attack", "defense", "attack"][
        id
      ] ?? "best");
}
const values = {
  pawn: 90,
  lance: 315,
  knight: 405,
  silver: 495,
  gold: 540,
  bishop: 855,
  rook: 990,
  promPawn: 540,
  promLance: 540,
  promKnight: 540,
  promSilver: 540,
  horse: 945,
  dragon: 1395,
};
const power = (n) => (n ? (6365 - 5341 * 0.8525 ** (n - 1)) / 1024 : 0);
const attack = (n) => [0, 0.0276, 0.0298][Math.min(2, n)];
const guard = (n) => [0, 0.0081, 0.0105][Math.min(2, n)];
// Score from the mover's viewpoint even though the turn has advanced.
export function styleScore(position, usi, style) {
  const p = position.clone(),
    us = p.color,
    move = p.createMoveByUSI(usi);
  if (!move || !p.isValidMove(move) || !p.doMove(move)) return NaN;
  const offensive = style === "attack";
  const king = p.board.findKing(offensive ? reverseColor(us) : us);
  if (!king) return NaN;
  let total = 0;
  for (const sq of Square.all) {
    let u = 0,
      v = 0;
    for (const from of p.listAttackers(sq)) {
      if (p.board.at(from).color === us) u++;
      else v++;
    }
    const distance = Math.max(Math.abs(sq.x - king.x), Math.abs(sq.y - king.y));
    total +=
      (offensive
        ? 92 * power(u) - 83 * power(v)
        : 83 * power(u) - 92 * power(v)) /
      (1 + distance);
    const piece = p.board.at(sq);
    if (!piece || piece.type === "king") continue;
    if (offensive && piece.color !== us)
      total += values[piece.type] * (attack(u) - guard(v));
    if (!offensive && piece.color === us)
      total += values[piece.type] * (guard(u) - attack(v));
  }
  return total;
}
const win = (e) => 100 / (1 + Math.exp(-e / 600));
export function withinBudget(level, first, gap) {
  const a = [150, 130, 110, 90, 70, 50][level - 3],
    x = Math.min(Math.abs(first), 2000);
  return gap > 0 && win(x) - win(x - gap) < win(0) - win(-a);
}
export function styledMove(rows, best, level, style, p) {
  if (!p || !["attack", "defense"].includes(style) || rows.length !== 2)
    return best;
  const [a, b] = rows;
  if (
    !rows.every(
      (r, i) =>
        r?.rank === i + 1 &&
        r.unit === "cp" &&
        !r.bound &&
        Number.isInteger(r.score) &&
        r.depth > 0 &&
        r.pv?.[0],
    ) ||
    a.depth !== b.depth ||
    a.pv[0] !== best ||
    b.pv[0] === best
  )
    return best;
  const gap = a.score - b.score;
  if (!withinBudget(level, a.score, gap)) return best;
  const diff = styleScore(p, b.pv[0], style) - styleScore(p, best, style);
  return gap < 5 * Math.max(0, diff) ? b.pv[0] : best;
}
