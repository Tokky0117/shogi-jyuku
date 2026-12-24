importScripts("yaneuraou.mini.js");
async function load(name) {
  const res = await fetch(name);
  if (!res.ok) throw Error(name);
  return new Uint8Array(await res.arrayBuffer());
}
let engine;
async function init(book) {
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
    "Threads value 1",
    "USI_Hash value 16",
    "FV_SCALE value 24",
    "BookDir value /",
    book ? "BookFile value user_book1.db" : "BookFile value no_book",
    "BookMoves value 999",
    "PvInterval value 120",
  ])
    engine.postMessage("setoption name " + option);
  engine.postMessage("isready");
  engine.postMessage("usinewgame");
}
onmessage = ({ data }) => {
  if (data.init)
    return init(data.book).catch((e) => postMessage("error " + e.message));
  for (const cmd of data) engine.postMessage(cmd);
};
