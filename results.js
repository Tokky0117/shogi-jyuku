// Local practice scale. Replace these provisional opponent anchors once calibrated.
export const materials = [
  "hinoki",
  "kaya",
  "marble",
  "lacquer",
  "kaya",
  "hinoki",
  "lacquer",
  "marble",
];
export function periodStart(months, now = new Date()) {
  if (!months) return -Infinity;
  const d = new Date(now.getFullYear(), now.getMonth() - months, 1);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(now.getDate(), last));
  return d.getTime();
}
export function tally(rows) {
  const wins = rows.filter((g) => g.result === "勝ち").length;
  const losses = rows.filter((g) => g.result === "負け").length;
  return {
    wins,
    losses,
    draws: rows.length - wins - losses,
    rate:
      wins + losses ? Math.round((100 * wins) / (wins + losses)) + "%" : "—",
  };
}
export function results(rows, months = 0, now = new Date()) {
  const since = periodStart(months, now);
  const sorted = rows
    .filter((g) => g.startPly == null && g.finished <= +now)
    .sort((a, b) => a.finished - b.finished || a.id.localeCompare(b.id));
  let rating = 1500,
    start = 1500;
  const games = [],
    trend = [];
  for (const g of sorted) {
    const cpu = 1500 + 100 * (g.level - 3);
    const actual = g.result === "勝ち" ? 1 : g.result === "負け" ? 0 : 0.5;
    rating += 32 * (actual - 1 / (1 + 10 ** ((cpu - rating) / 400)));
    if (g.finished < since) start = rating;
    else {
      games.push(g);
      trend.push(Math.round(rating));
    }
  }
  return {
    games,
    trend: [Math.round(start), ...trend],
    rating: Math.round(rating),
    change: Math.round(rating) - Math.round(start),
    ...tally(games),
  };
}
// Compare unclipped scores from the perspective of the player who just moved.
export function lost500(before, after, ply) {
  return (
    before != null &&
    after != null &&
    (before - after) * (ply % 2 ? 1 : -1) >= 500
  );
}
