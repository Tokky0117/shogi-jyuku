import { Search } from "./search.js";

export const value = (r) =>
  r.unit === "cp" ? r.score : Math.sign(r.score) * 100000;
export function loss(g, ply) {
  if (!ply || ply % 2 !== (g.side === "black" ? 1 : 0)) return;
  const a = g.scores[ply - 1],
    b = g.scores[ply];
  if (a && b) return (value(a) - value(b)) * (g.side === "black" ? 1 : -1);
}
export function grade(g, ply) {
  const delta = loss(g, ply);
  if (delta == null) return "";
  if (g.scores[ply - 1]?.pv?.[0] === g.moves[ply - 1]) return "最善手";
  if (delta >= 300) return "悪手";
  if (delta >= 120) return "疑問手";
  if (delta >= -80 && delta <= 40) return "好手";
  return "";
}
export function mistakes(g) {
  const points = [];
  for (let p = 1; p <= g.moves.length; p++)
    if (grade(g, p) === "悪手") points.push(p - 1);
  return points;
}
// Only compare full MultiPV sets from consecutive completed depths.
export class Stability {
  samples = [];
  accept(rows, count = 3) {
    const first = rows[0];
    if (
      rows.length !== count ||
      first.depth < 12 ||
      rows.some((r) => r.depth !== first.depth || r.bound || !r.pv[0])
    )
      return false;
    const signature =
      first.unit +
      ":" +
      first.pv[0] +
      ":" +
      rows
        .map((r) => r.pv[0])
        .sort()
        .join();
    const last = this.samples.at(-1);
    if (last?.depth === first.depth) return false;
    if (!last || last.depth + 1 !== first.depth || last.signature !== signature)
      this.samples = [];
    this.samples.push({ signature, depth: first.depth, score: first.score });
    this.samples = this.samples.slice(-3);
    const vals = this.samples.map((r) => r.score);
    return (
      vals.length === 3 &&
      (first.unit === "cp"
        ? Math.max(...vals) - Math.min(...vals) <= 9
        : vals.every((v) => v === first.score))
    );
  }
}

export class Analyst {
  constructor(game, onUpdate, options = {}) {
    this.g = game;
    this.update = onUpdate;
    this.runners = [new Search(), new Search()];
    this.jobs = [null, null];
    this.attempts = new Map();
    this.count = options.count || (() => 3);
    this.paused = true;
  }
  stop(i) {
    this.runners[i].stop();
    this.jobs[i] = null;
  }
  pause() {
    this.paused = true;
    this.stop(0);
    this.stop(1);
  }
  focus(ply, replay) {
    if (this.ply !== ply || this.replay !== replay) this.stop(0);
    this.ply = ply;
    this.replay = replay;
    this.paused = false;
    if (this.jobs[1]?.ply === ply) this.stop(1);
    this.schedule();
  }
  schedule() {
    if (this.paused) return;
    const { g, ply, replay } = this;
    const urgent = new Set(g.marks);
    for (const p of mistakes(g)) {
      urgent.add(p);
      urgent.add(p + 1);
    }
    const seconds = (p) => (urgent.has(p) || (replay && p === ply) ? 30 : 5);
    const needed = (p) =>
      !g.scores[p]?.stable &&
      g.scores[p]?.unit !== "end" &&
      (this.attempts.get(p) || 0) < seconds(p);
    if (ply >= 0 && !this.jobs[0] && needed(ply))
      this.start(0, ply, seconds(ply));
    if (this.jobs[1]) return;
    // Prioritise the position before the player's error, then the resulting position.
    const priority = new Map();
    for (let p = 1; p <= g.moves.length; p++) {
      const delta = loss(g, p);
      if (delta > 0) {
        priority.set(p - 1, delta);
        priority.set(p, delta);
      }
    }
    const pending = Array.from({ length: g.moves.length + 1 }, (_, p) => p)
      .filter(
        (p) =>
          p !== ply && needed(p) && (replay || urgent.has(p) || !g.scores[p]),
      )
      .sort(
        (a, b) =>
          (priority.get(b) || 0) - (priority.get(a) || 0) ||
          Number(urgent.has(b)) - Number(urgent.has(a)) ||
          a - b,
      );
    if (pending.length) this.start(1, pending[0], seconds(pending[0]));
  }
  start(slot, ply, seconds) {
    const g = this.g,
      runner = this.runners[slot],
      test = new Stability();
    const job = (this.jobs[slot] = { ply, seconds });
    const count = this.count(ply, g);
    const position =
      "position startpos" +
      (ply ? " moves " + g.moves.slice(0, ply).join(" ") : "");
    const finish = (rows = [], stable = false) => {
      if (this.jobs[slot] !== job) return;
      this.stop(slot);
      this.attempts.set(ply, seconds);
      record(rows, stable);
      this.schedule();
      this.update(ply, true);
    };
    function record(rows, stable = false) {
      const lines = rows
        .filter((r) => !r.bound)
        .map((r) => ({
          depth: r.depth,
          unit: r.unit,
          score: r.score * (ply % 2 ? -1 : 1),
          pv: r.pv.slice(0, 8),
        }));
      if (!lines.length || rows[0].bound) return;
      const old = g.scores[ply];
      if (old?.depth > lines[0].depth && !stable && old.lines?.length) return;
      g.scores[ply] = { ...lines[0], lines, stable };
    }
    if (!count) {
      queueMicrotask(() => finish());
      return;
    }
    runner.run(
      position,
      { count, go: "movetime " + (seconds * 1000 - 80) },
      (rows) => finish(rows),
      (rows) => {
        if (this.jobs[slot] !== job) return;
        if (test.accept(rows, count)) return finish(rows, true);
        record(rows);
        this.update(ply, false);
      },
      () => finish(),
      seconds * 1000,
    );
  }
}
