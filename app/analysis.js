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
    this.runners = [new Search(), new Search()];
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
    this.runners[i].stop();
    job?.resolve();
  }
  pause() {
    this.paused = true;
    this.stop(0);
    this.stop(1);
    for (const runner of this.runners) runner.dispose?.();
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
      runner = this.runners[slot],
      test = new Stability();
    const job = (this.jobs[slot] = { ply, seconds });
    job.done = new Promise((resolve) => {
      job.resolve = resolve;
    });
    const deadline = performance.now() + seconds * 1000;
    const count = this.count(ply, g);
    const position =
      "position startpos" +
      (ply ? " moves " + g.moves.slice(0, ply).join(" ") : "");
    const finish = (rows = [], stable = false) => {
      if (this.jobs[slot] !== job) return;
      record(rows, stable);
      this.stop(slot);
      this.attempts.set(ply, seconds);
      if (rows.length && g.scores[ply] && !g.scores[ply].book)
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
      const remaining = deadline - performance.now();
      if (remaining <= 0 || !count) return finish();
      runner.run(
        position,
        {
          count,
          analysis: true,
          threads:
            slot === 0
              ? threadCount(
                  globalThis.navigator?.hardwareConcurrency || 1,
                  this.replay,
                )
              : 1,
        },
        (rows) => finish(rows),
        (rows) => {
          if (this.jobs[slot] !== job) return;
          if (test.accept(rows, count)) return finish(rows, true);
          record(rows);
          this.update(ply, false);
        },
        () => finish(),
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
          .slice(0, count)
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
          entries.slice(0, count).every(validBookValue) &&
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

// Live play owns just one evaluation lane. Never schedule old marked/missing
// positions in the background: only the immediate before/after pair matters.
export class LiveAnalyst extends Analyst {
  phase = 0;
  schedule() {}
  pause() {
    this.phase++;
    super.pause();
  }
  inherit(ply) {
    if (reuseCandidateValue(this.g, ply)) this.update(ply, false);
  }
  playerTurn(ply) {
    this.phase++;
    this.stop(0);
    this.ply = ply;
    this.replay = false;
    this.paused = false;
    this.inherit(ply);
    if (
      !settled(this.g.scores[ply]) &&
      Math.max(this.g.budgets[ply] || 0, this.attempts.get(ply) || 0) < 5
    )
      this.start(0, ply, 5);
  }
  async cpuTurn(ply, deadline) {
    const phase = ++this.phase;
    this.ply = ply;
    this.replay = false;
    this.paused = false;
    const active = () => this.phase === phase && !this.paused;
    const before = ply - 1;
    const left = () => Math.max(0, deadline - performance.now());
    // Reserve some time for obtaining the new position's candidates. A
    // previous player-turn search can continue, but never beyond this cap.
    const wait = async (job, limit) => {
      if (!job) return;
      let timer;
      await Promise.race([
        job.done,
        new Promise((resolve) => {
          timer = setTimeout(resolve, limit);
        }),
      ]);
      clearTimeout(timer);
      if (active() && this.jobs[0] === job) this.stop(0);
    };
    try {
      if (this.jobs[0] && this.jobs[0].ply !== before) this.stop(0);
      if (before >= 0 && ply % 2 === (this.g.side === "black" ? 1 : 0)) {
        const beforeDeadline = performance.now() + Math.min(5000, left() / 2);
        const beforeLeft = () =>
          Math.max(0, beforeDeadline - performance.now());
        if (this.jobs[0]) await wait(this.jobs[0], beforeLeft());
        // If the player moved after the first search timed out, resume only
        // for the immediate previous position within the reserved budget.
        if (active() && !settled(this.g.scores[before]) && beforeLeft() >= 200)
          await wait(this.start(0, before, beforeLeft() / 1000), beforeLeft());
      }
      if (!active()) return;
      this.inherit(ply);
      if (!settled(this.g.scores[ply]) && left() >= 100)
        await wait(this.start(0, ply, Math.min(5000, left()) / 1000), left());
    } finally {
      if (active()) {
        this.stop(0);
        // MT stop is asynchronous. A CPU move must never leave the old
        // position searching/draining. Retain only a genuinely idle engine.
        if (this.runners[0].state !== "idle") this.runners[0].dispose?.();
        this.update(ply, true);
      }
    }
  }
}
