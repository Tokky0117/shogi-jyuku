import { styledMove } from "./style-choice.js";
import { logEvent } from "./diagnostics.js";
// A Search belongs to a single game and a single analysis lane.
// Serialize WASM allocation through readyok, including recovery and prewarming.
const queue = [];
let owner;
function pump() {
  if (owner || !queue.length) return;
  owner = queue.shift();
  owner.initialize();
}
function release(search) {
  const i = queue.indexOf(search);
  if (i >= 0) queue.splice(i, 1);
  if (owner === search) owner = null;
  pump();
}
let parallelUnavailable = false;
export function threadCount(cores, replay) {
  const spare = cores - (replay ? 1 : 2);
  return spare >= 4 ? 4 : spare >= 2 ? 2 : 1;
}
export function canReuse(previous, position) {
  if (!previous?.best) return false;
  const gap = previous.position === "position startpos" ? " moves " : " ";
  return position === previous.position + gap + previous.best;
}
export function parseInfo(line) {
  const match = line.match(
    /depth (\d+).*?multipv (\d+) score (cp|mate) ([-+]?\d+|[-+]) .*?pv (.+)/,
  );
  if (!match) return;
  const [, depth, rank, unit, raw, moves] = match;
  return {
    rank: +rank,
    bound: line.includes("bound"),
    depth: +depth,
    unit,
    score: raw === "-" ? -1 : raw === "+" ? 1 : Number(raw),
    pv: moves.trim().split(/\s+/).slice(0, 16),
  };
}
export class Search {
  warm(threads = 1) {
    threads = threads > 1 && !parallelUnavailable && globalThis.crossOriginIsolated &&
      typeof SharedArrayBuffer !== "undefined" ? threads : 1;
    if (this.worker || this.state === "queued") {
      if (this.threads === threads || this.active) return;
      this.dispose();
    }
    this.threads = threads;
    this.state = "queued";
    queue.push(this);
    pump();
  }
  dispose() {
    clearTimeout(this.timer);
    clearTimeout(this.watch);
    if (this.worker)
      logEvent("worker-stop", { threads: this.threads, state: this.state });
    this.worker?.terminate();
    this.worker = this.active = this.previous = null;
    this.cpuReady = false;
    this.state = "off";
    this.hasBook = false;
    release(this);
  }
  stop() {
    const job = this.active;
    if (!job) return;
    clearTimeout(this.timer);
    this.active = null;
    if (!job.options.analysis) return this.dispose();
    if (this.state !== "searching") return;
    logEvent("eval-stop", { threads: this.threads });
    // Synchronous WASM cannot read stop during go. Never queue behind it.
    if (this.threads === 1) return this.dispose();
    this.state = "stopping";
    this.worker.postMessage(["stop"]);
    this.watch = setTimeout(() => this.restart(), 600);
  }
  restart(cause = "watchdog") {
    logEvent("worker-restart", { cause, threads: this.threads, state: this.state });
    const job = this.active;
    const multi = this.threads > 1;
    if (this.state === "init" && !multi) this.initFailed = true;
    this.dispose();
    if (multi) parallelUnavailable = true;
    if (!job) return;
    if (multi && job.deadline > performance.now() + 100) {
      this.run(
        job.position,
        job.options,
        job.done,
        job.progress,
        job.fail,
        job.deadline - performance.now(),
      );
    } else job.fail();
  }
  run(position, options, done, progress, fail, limit = 10000) {
    this.stop();
    const threads =
      options.analysis &&
      !parallelUnavailable &&
      globalThis.crossOriginIsolated &&
      typeof SharedArrayBuffer !== "undefined"
        ? options.threads || 1
        : 1;
    // A normal CPU search can keep its TT and history across both moves,
    // even if the style selector chose the second move. Book files are
    // per-position and must never survive into another search.
    const reuseCPU =
      this.cpuReady && !options.analysis && !options.book &&
      this.state === "idle" && this.followsCpuTurn(position);
    if ((this.worker || this.state === "queued") && threads !== this.threads)
      this.dispose();
    const job = (this.active = {
      started: performance.now(), reused: !!reuseCPU,
      position,
      options,
      done,
      progress,
      fail,
      deadline: performance.now() + limit,
      rows: [],
      latest: [],
    });
    this.timer = setTimeout(() => {
      if (this.active !== job) return;
      if (this.usable(job)) return this.finish();
      if (!options.hardLimit) return this.restart();
      job.overdue = true;
      this.timer = setTimeout(
        () => {
          if (this.active === job) this.restart();
        },
        Math.max(0, options.hardLimit - limit),
      );
    }, limit);
    if (this.state === "idle") {
      if (reuseCPU) this.go();
      else this.prepare();
    } else this.warm(threads);
  }
  initialize() {
    const threads = this.threads;
    const options = this.active?.options || { analysis: this.evaluation };
    this.state = "init";
    try {
      const worker = (this.worker = new Worker("./engine.js"));
      logEvent("worker-start", { threads, analysis: !!options.analysis });
      worker.onerror = (event) => {
        if (worker === this.worker) this.restart(event?.message || "worker-error");
      };
      worker.onmessage = ({ data }) => {
        if (worker === this.worker) this.receive(data);
      };
      this.watch = setTimeout(() => this.restart("init-timeout"), threads > 1 ? 3500 : 5000);
      this.hasBook = !!options.book;
      worker.postMessage({ init: true, threads, book: options.book });
    } catch (error) {
      this.restart(String(error));
    }
  }
  followsCpuTurn(position) {
    const last = this.previous?.position;
    if (!last) return false;
    const prefix = last + (last === "position startpos" ? " moves " : " ");
    return position.startsWith(prefix) &&
      /^\S+ \S+$/.test(position.slice(prefix.length));
  }
  prepare() {
    const job = this.active;
    if (!job) return;
    if (job.options.book || this.hasBook) {
      this.hasBook = !!job.options.book;
      this.worker.postMessage({ configureBook: job.options.book || null });
    } else if (!this.cpuReady && canReuse(this.previous, job.position)) return this.go();
    this.cpuReady = false;
    this.state = "reset";
    this.previous = null;
    this.worker.postMessage(["isready", "usinewgame"]);
  }
  go() {
    const { position, options, deadline } = this.active;
    this.active.goAt = performance.now();
    this.state = "searching";
    this.previous = { position };
    if (options.analysis) logEvent("eval-go", {
      threads: this.threads, nodes: options.nodes, slot: options.slot, count: options.count,
    });
    const go = options.analysis
      ? options.nodes ? "nodes " + options.nodes : "movetime " + Math.max(1, Math.floor(deadline - performance.now() - 80))
      : options.go;
    this.worker.postMessage([
      "setoption name MultiPV value " + options.count,
      position,
      "go " + go,
    ]);
  }
  usable(job) {
    return (
      !!job.latest[0]?.pv[0] &&
      (!job.options.acceptMove || job.options.acceptMove(job.latest[0].pv[0]))
    );
  }
  finish(move) {
    const job = this.active;
    const rows = job.latest;
    const rawBest = move;
    const now = performance.now();
    if (job.options.acceptMove && move && !job.options.acceptMove(move))
      move = undefined;
    const usable = this.usable(job);
    if (job.options.nodes && !move)
      logEvent("eval-timeout", { ...job.metrics, slot: job.options.slot });
    if (!job.options.analysis && move &&
        this.state === "idle" && move !== "resign" && move !== "win") {
      clearTimeout(this.timer);
      this.active = null;
      this.cpuReady = !job.options.book;
    } else {
      this.stop();
    }
    if (!move && !usable) return job.fail();
    const stats = job.options.analysis ? { completed: !!move, ...job.metrics } : {
      requested: Number(job.options.go?.split(" ")[1]) || null,
      reused: job.reused,
      initMs: Math.round(job.goAt - job.started),
      searchMs: Math.round(now - job.goAt),
      bestmove: rawBest || null,
      reason: move ? "bestmove" : rawBest ? "invalid-bestmove" : "deadline-pv",
      ...job.metrics,
    };
    job.done(rows, move || rows[0].pv[0], stats);
  }
  receive(data) {
    if (data.startsWith("error")) return this.restart(data);
    if (data === "readyok") {
      clearTimeout(this.watch);
      this.state = "idle";
      this.initFailed = false;
      if (owner === this) logEvent("worker-ready", { threads: this.threads });
      release(this);
      if (this.active) {
        if (this.active.options.book && !this.hasBook) this.prepare();
        else this.go();
      }
      return;
    }
    if (data.startsWith("bestmove")) {
      clearTimeout(this.watch);
      const draining = this.state === "stopping";
      this.state = "idle";
      if (draining) return this.prepare();
      if (this.active?.options.analysis) logEvent("eval-done", { ...this.active.metrics, slot: this.active.options.slot });
      if (this.active) this.finish(data.split(" ")[1]);
      return;
    }
    const job = this.active;
    if (!job || this.state !== "searching") return;
    if (data.startsWith("info depth")) {
      const field = (key) => Number(data.match(new RegExp(" " + key + " ([0-9]+)"))?.[1] ?? NaN);
      job.metrics = { nodes: field("nodes"), nps: field("nps"),
        depth: field("depth"), engineMs: field("time"), mate: data.includes("score mate ") };
    }
    const row = parseInfo(data);
    if (!row || row.rank > job.options.count) return;
    if (row.rank === 1) {
      job.rows = [];
      if (job.options.acceptMove && !job.options.acceptMove(row.pv[0])) return;
    }
    if (
      row.bound ||
      row.rank !== job.rows.length + 1 ||
      (row.rank > 1 && row.depth !== job.rows[0].depth)
    )
      return;
    if (row.rank === 1) this.previous.best = row.pv[0];
    job.rows.push(row);
    job.latest = job.rows.slice();
    job.progress?.(job.latest);
    if (this.active === job && job.overdue && this.usable(job)) this.finish();
  }
}
export const levels = [
  "3級",
  "2級",
  "1級",
  "初段",
  "二段",
  "三段",
  "四段",
  "五段",
  "六段",
];
export function opponent(level, style = "best") {
  const nodes =
    level < 3
      ? [100, 250, 550][level]
      : (style === "best"
          ? [3066, 3422, 3989, 4690, 5571, 6700]
          : [3465, 3862, 4508, 5284, 6214, 7330])[level - 3];
  return { count: level < 3 ? 4 : 2, go: "nodes " + nodes };
}
export function choose(rows, best, level, style, p) {
  if (level >= 3) return styledMove(rows, best, level, style, p);
  if (rows.length < 2 || rows[0].unit === "mate") return best;
  const choices = rows.filter(
    (r) => r.unit === "cp" && r.score >= rows[0].score - [320, 210, 120][level],
  );
  if (!choices.length || Math.random() < [0.3, 0.45, 0.6][level]) return best;
  return choices[Math.floor(Math.random() * choices.length)].pv[0];
}
