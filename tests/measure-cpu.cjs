(async () => {
  const b = await require("playwright").chromium.launch({
    executablePath: process.env.BROWSER_PATH,
  });
  try {
    const p = await b.newPage();
    await p.goto("http://127.0.0.1:8080/#page=settings");
    await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await p.reload();
    await p.waitForFunction(() => crossOriginIsolated, null, { timeout: 6000 });
    const { opponent } = await import("../app/search.js");
    for (const style of ["best", "attack"])
      for (let level = 3; level <= 8; level++) {
        const n = Number(opponent(level, style).go.split(" ")[1]);
        const result = await p.evaluate(async (n) => {
          const pos =
            "position startpos moves 7g7f 3c3d 2g2f 8c8d 2f2e 8d8e 8h2b+ 3a2b 7i8h 2b3c 8h7g";
          const a = new Worker("./engine.js"),
            cpu = new Worker("./engine.js");
          try {
            return await new Promise((resolve, reject) => {
              let nodes = 0,
                depth = 0,
                rank = 0,
                begin,
                live = false;
              setTimeout(() => reject("timeout"), 15000);
              a.onmessage = ({ data: d }) => {
                if (d === "readyok")
                  a.postMessage([
                    "setoption name MultiPV value 3",
                    pos,
                    "go movetime 9700",
                  ]);
                if (!begin && d.startsWith("info")) {
                  live = true;
                  begin = performance.now();
                  cpu.postMessage({ init: true, threads: 1 });
                }
                if (d.startsWith("bestmove")) live = false;
              };
              cpu.onmessage = ({ data: d }) => {
                if (d === "readyok")
                  cpu.postMessage([
                    "setoption name MultiPV value 2",
                    pos,
                    "go nodes " + n,
                  ]);
                if (d.startsWith("info")) {
                  nodes = Math.max(nodes, +(d.match(/ nodes (\d+)/)?.[1] || 0));
                  depth = +d.split(" ")[2];
                  rank = Math.max(rank, +(d.match(/multipv (\d+)/)?.[1] || 0));
                }
                if (d.startsWith("bestmove"))
                  resolve({
                    target: n,
                    nodes,
                    depth,
                    rank,
                    ms: Math.round(performance.now() - begin),
                    live,
                  });
              };
              a.postMessage({ init: true, threads: 4 });
            });
          } finally {
            a.terminate();
            cpu.terminate();
          }
        }, n);
        console.log(result);
        if (
          result.nodes < n ||
          result.rank !== 2 ||
          !result.live ||
          result.ms >= 9800
        )
          throw Error("CPU budget verification failed");
      }
  } finally {
    await b.close();
  }
})();
