importScripts("yaneuraou.mini.js");
async function load(name) {
  const res = await fetch(name);
  if (!res.ok) throw Error(name);
  return new Uint8Array(await res.arrayBuffer());
}
let engine;
async function init() {
  const [wasmBinary, nn, progress] = await Promise.all(
    ["yaneuraou.mini.wasm", "nn.bin", "progress.bin"].map(load),
  );
  engine = await YaneuraOu_Mini({ wasmBinary });
  engine.FS.mkdir("/eval");
  engine.FS.writeFile("/eval/nn.bin", nn);
  engine.FS.writeFile("/eval/progress.bin", progress);
  engine.addMessageListener((line) => {
    if (/^(info depth|bestmove|readyok)/.test(line)) postMessage(line);
  });
  engine.postMessage("usi");
  for (const option of [
    "Threads value 1",
    "USI_Hash value 16",
    "FV_SCALE value 24",
    "BookFile value no_book",
    "PvInterval value 120",
  ])
    engine.postMessage("setoption name " + option);
  engine.postMessage("isready");
  engine.postMessage("usinewgame");
}
onmessage = ({ data }) => {
  for (const cmd of data) engine.postMessage(cmd);
};
init().catch((e) => postMessage("error " + e.message));
