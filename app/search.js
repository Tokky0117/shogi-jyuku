// Synchronous WASM cannot consume "stop" mid-search. Terminate on timeout or navigation.
export class Search {
  stop() {
    this.worker?.terminate();
    this.worker = null;
    clearTimeout(this.timer);
  }
  run(position, options, done, progress, fail, limit = 10000) {
    this.stop();
    const worker = (this.worker = new Worker("./engine.js"));
    worker.postMessage({ init: true, book: options.book });
    let results = [];
    const finish = (move) => {
      this.stop();
      if (!move && !results[0]) return fail();
      done(results.filter(Boolean), move || results[0].pv[0]);
    };
    worker.onerror = () => {
      if (worker !== this.worker) return;
      this.stop();
      fail();
    };
    const started = performance.now();
    this.timer = setTimeout(worker.onerror, limit);
    worker.onmessage = ({ data }) => {
      if (worker !== this.worker) return;
      if (data.startsWith("error")) return worker.onerror();
      if (data === "readyok") {
        clearTimeout(this.timer);
        this.timer = setTimeout(
          () => finish(),
          Math.max(1, limit - performance.now() + started),
        );
        worker.postMessage([
          "setoption name MultiPV value " + options.count,
          position,
          "go " + options.go,
        ]);
        return;
      }
      if (data.startsWith("bestmove")) return finish(data.split(" ")[1]);
      const match = data.match(
        /depth (\d+).*?multipv (\d+) score (cp|mate) ([-+]?\d+|[-+]) .*?pv (.+)/,
      );
      if (!match) return;
      const [, depth, rank, unit, raw, line] = match;
      const score = Number(raw) || (raw === "-" ? -1 : raw === "+" ? 1 : 0);
      const item = {
        bound: data.includes("bound"),
        depth: +depth,
        unit,
        score,
        pv: line.trim().split(/\s+/).slice(0, 16),
      };
      if (!results[rank - 1] || !data.includes("bound"))
        results[rank - 1] = item;
      progress?.(results.filter(Boolean));
    };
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
export function opponent(level) {
  const nodes = [100, 250, 550, 1200, 3000, 8000, 24000, 90000, 0][level];
  return {
    count: level < 4 ? 4 : 1,
    go:
      "btime 180000 wtime 180000 byoyomi 1000" +
      (nodes ? " nodes " + nodes : ""),
  };
}
export function choose(rows, best, level) {
  if (level >= 4 || rows.length < 2 || rows[0].unit === "mate") return best;
  const choices = rows.filter(
    (r) =>
      r.unit === "cp" && r.score >= rows[0].score - [320, 210, 120, 60][level],
  );
  if (!choices.length || Math.random() < [0.3, 0.45, 0.6, 0.8][level])
    return best;
  return choices[Math.floor(Math.random() * choices.length)].pv[0];
}
