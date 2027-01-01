
async function load(name) {
  const res = await fetch(name);
  if (!res.ok) throw Error(name);
  return new Uint8Array(await res.arrayBuffer());
}
let engine;
async function init(book, threads) {
  const name = threads > 1 ? "mt" : "yaneuraou.mini";
  importScripts(name + ".js");
  // WebKit may bypass the offline cache for importScripts in nested workers.
  // Pass the cached glue to Emscripten so each pthread can load it locally.
  const [wasmBinary, nn, progress, script] = await Promise.all([
    load(name + ".wasm"), load("nn.bin"), load("progress.bin"),
    threads > 1 ? load(name + ".js") : null,
  ]);
  engine = await YaneuraOu_Mini({
    wasmBinary,
    mainScriptUrlOrBlob: script
      ? new Blob([script], { type: "text/javascript" })
      : new URL(name + ".js", location.href).href,
  });
  engine.FS.mkdir("/eval");
  engine.FS.writeFile("/eval/nn.bin", nn);
  engine.FS.writeFile("/eval/progress.bin", progress);
  engine.addMessageListener((line) => {
    if (/^(info depth|bestmove|readyok)/.test(line)) postMessage(line);
  });
  // Supply only the current position to the native priority-book reader.
  if (book) {
    const db = (move, score = 0) =>
      "#YANEURAOU-DB2016 1.00\nsfen " +
      book.sfen +
      "\n" +
      move +
      " none " + score + " 32 1\n";
    engine.FS.writeFile(
      "/user_book1.db",
      book.base ? db(book.base.move, book.base.score) : "#YANEURAOU-DB2016 1.00\n",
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
    // App already selected the legal book move. Do not silently discard it
    // merely because the actual book score is negative.
    ...(book ? ["BookEvalBlackLimit value -99999", "BookEvalWhiteLimit value -99999"] : []),
    "PvInterval value 0",
  ])
    engine.postMessage("setoption name " + option);
  engine.postMessage("isready");
  engine.postMessage("usinewgame");
}
// Alternate native file names so the engine cannot reuse a cached book
// from a different position. The following isready loads the selected file.
let second = false;
function configureBook(book) {
  let file = "no_book";
  if (book) {
    second = !second;
    file = second ? "user_book2.db" : "user_book1.db";
    const entry = book.base;
    engine.FS.writeFile("/" + file, "#YANEURAOU-DB2016 1.00\nsfen " +
      book.sfen + "\n" + entry.move + " none " + entry.score + " 32 1\n");
    for (const side of ["Black", "White"])
      engine.postMessage("setoption name BookEval" + side + "Limit value -99999");
  }
  engine.postMessage("setoption name BookFile value " + file);
}
onmessage = ({ data }) => {
  if ("configureBook" in data) return configureBook(data.configureBook);
  if (data.init)
    return init(data.book, data.threads).catch((e) => postMessage("error " + e.message));
  for (const cmd of data) engine.postMessage(cmd);
};
