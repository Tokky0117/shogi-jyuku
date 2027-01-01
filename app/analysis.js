import { Search, threadCount } from "./search.js";
import {
  judge,
  expected,
  spread,
  validBookSet,
  validBookValue,
  settled,
  reuseCandidateValue,
} from "./judgment.js";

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
    this.runners = options.runners || [new Search(), new Search()];
    for (const runner of this.runners) runner.evaluation = true;
    this.jobs = [null, null];
    this.attempts = new Map();
    game.budgets ??= [];
    this.focusOnly = options.focusOnly;
    this.count = options.count || (() => 3);
    this.book = options.book;
    this.paused = true;
  }
  stop(i) {
    const job = this.jobs[i];
    this.jobs[i] = null;
    clearTimeout(job?.bookTimer);
    job?.bookController?.abort();
    (job?.runner || this.runners[i]).stop();
    job?.resolve();
  }
  pause(dispose = true) {
    this.paused = true;
    this.stop(1);
    this.stop(0);
    if (dispose) for (const runner of this.runners) runner.dispose?.();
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
      if (!j || p % 2 !== (g.side === "black" ? 1 : 0)) continue;
      const important =
        j.candidate === "悪手" || j.candidate === "大悪手" || j.borderline;
      for (const i of [p - 1, p]) {
        if (important || (j.pending && g.scores[i])) urgent.add(i);
        if (j.pending && g.scores[p - 1]?.stable && g.scores[p]?.stable)
          recheck.add(i);
        priority.set(i, Math.max(priority.get(i) || 0, j.loss || 0));
      }
    }
    const seconds = (p) => (urgent.has(p) || (replay && p === ply) ? 30 : 5);
    const needed = (p) =>
      !validBookSet(g.scores[p]) &&
      (!g.scores[p]?.stable || recheck.has(p)) &&
      g.scores[p]?.unit !== "end" &&
      Math.max(this.attempts.get(p) || 0, g.budgets[p] || 0) < seconds(p);
    if (ply >= 0 && !this.jobs[0] && needed(ply))
      this.start(0, ply, seconds(ply));
    if (this.focusOnly || this.jobs[1]) return;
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
      test = new Stability();
    const job = (this.jobs[slot] = { ply, seconds });
    job.done = new Promise((resolve) => {
      job.resolve = resolve;
    });
    const deadline = performance.now() + seconds * 1000;
    const bookCount = this.count(ply, g);
    const count = this.live ? Math.min(1, bookCount) : bookCount;
    const position =
      "position startpos" +
      (ply ? " moves " + g.moves.slice(0, ply).join(" ") : "");
    const finish = (rows = [], stable = false, completed = false) => {
      if (this.jobs[slot] !== job) return;
      record(rows, stable);
      if (this.live && completed && rows.length && g.scores[ply]?.depth === rows[0].depth && g.scores[ply]?.pv?.[0] === rows[0].pv[0])
        g.scores[ply].liveDone = true;
      this.stop(slot);
      this.attempts.set(ply, seconds);
      if (!this.live && rows.length && g.scores[ply] && !g.scores[ply].book)
        g.budgets[ply] = Math.max(g.budgets[ply] || 0, Math.floor(seconds));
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
      if (old?.unit === "end" || validBookSet(old) || (old?.stable && !stable))
        return;
      if (g.inherited) delete g.inherited[ply];
      const first = lines[0];
      if (!stable && old && first.depth < old.depth) return;
      if (
        lines.length !== count ||
        new Set(lines.map((l) => l.pv[0])).size !== count
      ) {
        // Keep the previous complete set intact for judgment and PV playback.
        if (old?.lines?.length === count) {
          if (first.depth >= (old.preview?.depth ?? old.depth))
            old.preview = first;
        } else {
          g.scores[ply] = {
            ...first,
            lines: [first],
            partial: true,
            stable: false,
          };
        }
        return;
      }
      const next = (g.scores[ply] = { ...first, lines, stable });
      if (!stable && old?.preview?.depth > first.depth)
        next.preview = old.preview;
      if (test.scoreStable(rows[0])) next.scoreStable = true;
    }
    const search = () => {
      if (this.jobs[slot] !== job) return;
      // If the third allocation failed, share the first evaluator. Waiting
      // consumes the same deadline, and never touches the CPU move worker.
      let runner = this.runners[slot];
      if (this.live && slot === 1 && runner.initFailed) {
        if (this.jobs[0]) {
          this.jobs[0].done.then(search);
          return;
        }
        runner = this.runners[0];
      }
      job.runner = runner;
      const remaining = deadline - performance.now();
      if (remaining <= 0 || !count) return finish();
      runner.run(
        position,
        {
          count,
          analysis: true,
          ...(this.live ? { nodes: 300000, slot } : {}),
          threads:
            !this.live && slot === 0
              ? threadCount(
                  globalThis.navigator?.hardwareConcurrency || 1,
                  this.replay,
                )
              : 1,
        },
        (rows, _, stats) => finish(rows, false, stats?.completed),
        (rows) => {
          if (this.jobs[slot] !== job) return;
          if (!this.live && test.accept(rows, count)) return finish(rows, true);
          record(rows);
          this.update(ply, false);
        },
        () => {
          if (this.live && slot === 1 && runner === this.runners[1] && runner.initFailed)
            search();
          else finish();
        },
        remaining,
      );
    };
    if (!count) queueMicrotask(() => finish());
    else if (this.book) {
      // Bound the lookup by the same position deadline. On a valid hit, do
      // not start WASM at all. Ignore late results after timeout/cancellation.
      let decided = false;
      job.bookController = new AbortController();
      const receive = (entries = []) => {
        if (decided || this.jobs[slot] !== job) return;
        decided = true;
        clearTimeout(job.bookTimer);
        job.bookController.abort();
        entries = Array.isArray(entries) ? entries : [];
        const lines = entries
          .slice(0, bookCount)
          .filter((r) => r?.pv?.[0])
          .map((r) => ({
            unit: r.unit,
            depth: r.depth,
            score: r.score * (ply % 2 ? -1 : 1),
            pv: r.pv.slice(0, 8),
          }));
        const result = { ...lines[0], lines, book: true, stable: false };
        if (
          lines.length &&
          entries.slice(0, bookCount).every(validBookValue) &&
          validBookSet(result)
        ) {
          g.scores[ply] = result;
          if (g.inherited) delete g.inherited[ply];
          finish();
        } else search();
      };
      job.bookTimer = setTimeout(
        receive,
        Math.max(0, Math.min(1500, deadline - performance.now())),
      );
      try {
        Promise.resolve(this.book(ply, g, job.bookController.signal)).then(
          receive,
          () => receive(),
        );
      } catch {
        receive();
      }
    } else search();
    return job;
  }
}

// Each side has its own single-thread worker. Never restart the previous
// position when control passes to the CPU.
export class LiveAnalyst extends Analyst {
  live = true;
  schedule() {}
  inherit(ply) {
    if (reuseCandidateValue(this.g, ply)) this.update(ply, false);
  }
  playerTurn(ply) {
    this.paused = false;
    this.inherit(ply);
    if (this.jobs[0]?.ply === ply) return;
    this.stop(0);
    if (!this.g.scores[ply]?.liveDone && !settled(this.g.scores[ply]) && !this.attempts.has(ply))
      this.start(0, ply, 5);
  }
  async cpuTurn(ply, deadline) {
    this.paused = false;
    if (this.jobs[0]?.ply !== ply - 1) this.stop(0);
    this.inherit(ply);
    const left = Math.min(5000, deadline - performance.now());
    if (left > 0 && !this.g.scores[ply]?.liveDone && !settled(this.g.scores[ply]) && !this.attempts.has(ply))
      this.start(1, ply, left / 1000);
    const jobs = this.jobs.slice();
    let timer;
    await Promise.race([
      Promise.all(jobs.map(j => j?.done)),
      new Promise(resolve => { timer = setTimeout(resolve, Math.max(0, left)); }),
    ]);
    clearTimeout(timer);
    jobs.forEach((j, i) => {
      if (j && this.jobs[i] === j) this.stop(i);
    });
  }
}
