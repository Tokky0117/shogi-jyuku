
async function load(name) {
  const res = await fetch(name);
  if (!res.ok) throw Error(name);
  return new Uint8Array(await res.arrayBuffer());
}
let engine;
async function init(book, threads) {
  const name = threads > 1 ? "mt" : "yaneuraou.mini";
  importScripts(name + ".js");
  const [wasmBinary, nn, progress] = await Promise.all(
    [name + ".wasm", "nn.bin", "progress.bin"].map(load),
  );
  engine = await YaneuraOu_Mini({ wasmBinary, mainScriptUrlOrBlob: new URL(name + ".js", location.href).href });
  engine.FS.mkdir("/eval");
  engine.FS.writeFile("/eval/nn.bin", nn);
  engine.FS.writeFile("/eval/progress.bin", progress);
  engine.addMessageListener((line) => {
    if (/^(info depth|bestmove|readyok)/.test(line)) postMessage(line);
  });
  // Supply only the current position to the native priority-book reader.
  if (book) {
    const db = (move) =>
      "#YANEURAOU-DB2016 1.00\nsfen " +
      book.sfen +
      "\n" +
      move +
      " none 0 32 1\n";
    engine.FS.writeFile(
      "/user_book1.db",
      book.base ? db(book.base) : "#YANEURAOU-DB2016 1.00\n",
    );
    if (book.priority)
      engine.FS.writeFile("/user_book1-000.db", db(book.priority));
  }
  engine.postMessage("usi");
  for (const option of [
    "Threads value " + threads,
    "USI_Hash value 16",
    "FV_SCALE value 24",
    "BookDir value /",
    book ? "BookFile value user_book1.db" : "BookFile value no_book",
    "BookMoves value 999",
    "PvInterval value 0",
  ])
    engine.postMessage("setoption name " + option);
  engine.postMessage("isready");
  engine.postMessage("usinewgame");
}
onmessage = ({ data }) => {
  if (data.init)
    return init(data.book, data.threads).catch((e) => postMessage("error " + e.message));
  for (const cmd of data) engine.postMessage(cmd);
};
