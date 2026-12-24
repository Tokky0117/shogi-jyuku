import { Search } from "./search.js";
import { judge, expected, spread } from "./judgment.js";

export const value = (r) =>
  r.unit === "cp" ? r.score : Math.sign(r.score) * 100000;
export { grade, loss, mistakes } from "./judgment.js";
// Only compare full MultiPV sets from consecutive completed depths.
export class Stability {
  samples = [];
  probabilities = [];
  scoreStable(row) {
    const values = this.probabilities;
    return (
      values.length === 3 &&
      values[2].depth === row.depth &&
      values[2].score === row.score &&
      Math.max(...values.map((r) => r.p)) -
        Math.min(...values.map((r) => r.p)) <=
        spread
    );
  }
  accept(rows, count = 3) {
    const first = rows[0];
    if (
      rows.length !== count ||
      first.depth < 12 ||
      rows.some((r) => r.depth !== first.depth || r.bound || !r.pv[0])
    )
      return false;
    if (new Set(rows.map((r) => r.pv[0])).size !== count) return false;
    const prev = this.probabilities.at(-1);
    if (first.unit !== "cp") this.probabilities = [];
    else if (prev?.depth !== first.depth) {
      if (prev?.depth + 1 !== first.depth) this.probabilities = [];
      this.probabilities.push({
        depth: first.depth,
        score: first.score,
        p: expected(first.score),
      });
      this.probabilities = this.probabilities.slice(-3);
    }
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
    game.budgets ??= [];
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
    const priority = new Map(),
      urgent = new Set(g.marks),
      recheck = new Set();
    for (let p = 1; p <= g.moves.length; p++) {
      const j = judge(g, p);
      if (!j) continue;
      const important =
        j.candidate === "悪手" || j.candidate === "好手" || j.borderline;
      for (const i of [p - 1, p]) {
        if (important || (j.pending && g.scores[i])) urgent.add(i);
        if (j.pending && g.scores[p - 1]?.stable && g.scores[p]?.stable)
          recheck.add(i);
        priority.set(i, Math.max(priority.get(i) || 0, j.loss || 0));
      }
    }
    const seconds = (p) => (urgent.has(p) || (replay && p === ply) ? 30 : 5);
    const needed = (p) =>
      (!g.scores[p]?.stable || recheck.has(p)) &&
      g.scores[p]?.unit !== "end" &&
      Math.max(this.attempts.get(p) || 0, g.budgets[p] || 0) < seconds(p);
    if (ply >= 0 && !this.jobs[0] && needed(ply))
      this.start(0, ply, seconds(ply));
    if (this.jobs[1]) return;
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
      if (rows.length && g.scores[ply]) g.budgets[ply] = seconds;
      this.schedule();
      this.update(ply, true);
    };
    function record(rows, stable = false) {
      if (!rows.length || rows[0].bound) return;
      const lines = rows
        .filter((r) => !r.bound && r.depth === rows[0].depth && r.pv[0])
        .map((r) => ({
          depth: r.depth,
          unit: r.unit,
          score: r.score * (ply % 2 ? -1 : 1),
          pv: r.pv.slice(0, 8),
        }));
      if (!lines.length) return;
      const old = g.scores[ply];
      if (
        !stable &&
        (old?.stable ||
          (old?.lines?.length &&
            (old.depth > lines[0].depth ||
              (old.lines.length === count && lines.length !== count))))
      )
        return;
      g.scores[ply] = { ...lines[0], lines, stable };
      if (lines.length === count && test.scoreStable(rows[0]))
        g.scores[ply].scoreStable = true;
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
