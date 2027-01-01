import { Search, opponent, threadCount } from "./search.js";
import { logEvent } from "./diagnostics.js";

// Same 41-ply position, fresh engines in both arms. Exclude startup from searchMs.
const position = "position startpos moves 2g2f 9c9d 2f2e 4a3b 9g9f 8c8d 7g7f 8d8e 8h7g 3c3d 7i6h 1c1d 1g1f 2b7g+ 6h7g 3a2b 3i3h 7a7b 3g3f 6c6d 2i3g 7b6c 5i6h 2b3c 3g4e 3c4d 4g4f B*1c 3h3g 4d4e 4f4e N*6e S*6f 6e7g+ 6f7g 2a3c N*5e 6c5d 4e4d 5d5e 2e2d";

async function sample(parallel, signal) {
  const cpu = new Search(), evaluator = new Search();
  let cancel, active = false;
  const abort = () => cancel(new Error("中止"));
  signal.addEventListener("abort", abort);
  try {
    if (parallel) await new Promise((resolve, reject) => {
      cancel = reject;
      const end = () => { active = false; reject(new Error("並行探索を開始できません")); };
      evaluator.run(position, { analysis: true, count: 3,
        threads: threadCount(navigator.hardwareConcurrency || 1, false) },
        end, () => { active = true; resolve(); }, end, 15000);
    });
    return await new Promise((resolve, reject) => {
      cancel = reject;
      cpu.run(position, { ...opponent(8), hardLimit: 20000 }, (_, move, stats) => {
        const row = { parallel, move, ...stats, evalThreads: evaluator.threads || 0,
          overlap: active && evaluator.state === "searching" };
        logEvent("test-sample", row);
        if (!stats.bestmove || !(stats.nodes >= stats.requested) || (parallel && !row.overlap))
          reject(new Error("測定条件未達。診断ログを確認してください"));
        else resolve(row);
      }, null, () => reject(new Error("CPU探索失敗")), 9800);
    });
  } finally {
    signal.removeEventListener("abort", abort);
    cpu.dispose();
    evaluator.dispose();
  }
}

export function installTest(button, status) {
  const label = button.textContent;
  let controller;
  const stop = () => controller?.abort();
  window.addEventListener("hashchange", stop);
  window.addEventListener("pagehide", stop);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  button.onclick = async () => {
    if (controller) return stop();
    controller = new AbortController();
    button.textContent = "テスト中止";
    const rows = [];
    logEvent("test-start", { nodes: 6700, ply: 41 });
    try {
      for (const parallel of [false, true, true, false]) {
        status.textContent = (parallel ? "並行" : "単独") + " 測定中 " + (rows.length + 1) + "/4";
        rows.push(await sample(parallel, controller.signal));
      }
      const avg = (i,j) => Math.round((rows[i].searchMs + rows[j].searchMs) / 2);
      status.textContent = "平均探索時間　単独 " + avg(0,3) + "ms ／ 並行 " + avg(1,2) +
        "ms　" + (rows.every(r => r.move === rows[0].move) ? "全手一致" : "指し手に差あり");
    } catch (error) {
      status.textContent = error.message;
    } finally {
      logEvent("test-end", { summary: status.textContent });
      controller = null;
      button.textContent = label;
    }
  };
}
