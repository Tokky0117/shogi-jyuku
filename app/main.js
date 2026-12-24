import {
  Record,
  Position,
  Square,
  handPieceTypes,
  pieceTypeToStringForBoard as glyph,
  formatMove,
  reverseColor,
  judgeJishogiDeclaration,
} from "tsshogi";
import {
  books,
  lookup,
  cacheBooks,
  extras,
  downloads,
  imported,
  importFile,
} from "./books";
import { Search, analysis, levels, opponent, choose } from "./search";
import { restore, snapshot, archive, list } from "./storage";

const $ = (id) => document.getElementById(id);
const node = (tag, text = "", cls = "") => {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = cls;
  return el;
};
function button(text, cls, action) {
  const el = node("button", text, cls);
  el.onclick = action;
  return el;
}
const label = (c) => (c === "black" ? "▲ 先手" : "△ 後手");
const ranks = "一二三四五六七八九";
const cpu = new Search(),
  evaluator = new Search(),
  review = new Search();
let game,
  record,
  screen,
  side = "black",
  index = 0,
  selection = null,
  options = [],
  epoch = 0;
let provisional = {},
  flashTimer,
  searching = null,
  failed = new Set(),
  saving = false;
const ongoing = () => game && !game.result;
const human = () => ongoing() && record.position.color === game.side;
const description = (g) =>
  label(g.side) +
  " ・ アマ" +
  levels[g.level] +
  " ・ " +
  (books[g.book] || extras[g.book] || "定跡なし");
function notice(message = "") {
  $("notice").hidden = !message;
  $("notice").textContent = message;
}
function save() {
  try {
    snapshot(game);
  } catch {
    notice("一時保存に失敗しました。ブラウザの空き容量を確認してください。");
  }
}
function buildRecord(g, ply = g.moves.length) {
  const r = new Record();
  for (const usi of g.moves.slice(0, ply)) {
    const m = r.position.createMoveByUSI(usi);
    if (!m || !r.append(m)) throw Error("棋譜を復元できません");
  }
  return r;
}
function positionCommand(ply) {
  return (
    "position startpos" +
    (ply ? " moves " + game.moves.slice(0, ply).join(" ") : "")
  );
}
function legalFrom(p, from) {
  const moves = [];
  for (const to of Square.all) {
    const m = p.createMove(from, to);
    if (!m) continue;
    if (p.isValidMove(m)) moves.push(m);
    if (from instanceof Square && p.isValidMove(m.withPromote()))
      moves.push(m.withPromote());
  }
  return moves;
}
function hasMove(p) {
  return (
    p.board.listSquaresByColor(p.color).some((s) => legalFrom(p, s).length) ||
    handPieceTypes.some(
      (t) => p.hand(p.color).count(t) && legalFrom(p, t).length,
    )
  );
}
function change(view) {
  screen = view;
  $("table").hidden = view === "archive";
  $("setup").hidden = view !== "setup";
  $("play").hidden = view !== "live" && view !== "review";
  $("archive").hidden = view !== "archive";
  $("history").classList.toggle("on", view === "archive" || view === "review");
  $("home").classList.toggle("on", view === "setup" || view === "live");
  $("tools").hidden = view !== "live";
  $("review").hidden = $("again").hidden = view !== "review";
  $("flash").textContent = "";
  selection = null;
  options = [];
  review.stop();
  if (!ongoing()) stopAnalysis();
  if (view !== "archive") render();
}
function setup() {
  if (saving) return;
  game = null;
  record = new Record();
  index = 0;
  change("setup");
}
function orient(c) {
  side = c;
  for (const id of ["black", "white"]) $(id).classList.toggle("on", c === id);
  if (screen === "setup") render();
}
function start() {
  if (ongoing() || saving) return;
  const choice = $("book").value;
  const ids = [...Object.keys(books), ...extraIds];
  const book =
    choice === "random" ? ids[Math.floor(Math.random() * ids.length)] : choice;
  resume({
    id: crypto.randomUUID(),
    side,
    level: +$("level").value,
    book,
    effects: $("effects").checked,
    moves: [],
    marks: [],
    scores: {},
    drafts: {},
    started: Date.now(),
  });
}
function resume(data) {
  flashed = data.moves.length;
  game = data;
  game.drafts ??= {};
  epoch++;
  provisional = {};
  failed.clear();
  record = buildRecord(game);
  index = game.moves.length;
  save();
  change("live");
  advance();
}
function select(from) {
  selection = from;
  options = from ? legalFrom(record.position, from) : [];
  drawBoard();
}
function clickSquare(square) {
  if (screen !== "live" || !human()) return;
  const p = record.position;
  if (p.board.at(square)?.color === p.color)
    return select(selection?.usi === square.usi ? null : square);
  const choices = options.filter((m) => m.to.equals(square));
  if (choices.length === 1) return play(choices[0]);
  if (choices.length === 2) {
    $("plain").onclick = () => {
      $("promote").close();
      play(choices[0]);
    };
    $("promoted").onclick = () => {
      $("promote").close();
      play(choices[1]);
    };
    $("promote").showModal();
  } else select(null);
}
function drawBoard() {
  const p = record.position;
  const bottom = screen === "setup" ? side : game.side;
  const flip = bottom === "white";
  const cells = flip ? [...Square.all].reverse() : Square.all;
  const last = record.current.move?.to;
  $("files").replaceChildren(
    ...[...(flip ? "123456789" : "987654321")].map((c) => node("small", c)),
  );
  $("ranks").replaceChildren(
    ...(flip ? [...ranks].reverse() : [...ranks]).map((c) => node("small", c)),
  );
  $("board").replaceChildren(
    ...cells.map((sq, i) => {
      const piece = p.board.at(sq);
      const el = button("", "cell", () => clickSquare(sq));
      if ([20, 23, 47, 50].includes(i)) el.classList.add("star");
      if (last?.equals(sq)) el.classList.add("last");
      if (selection?.usi === sq.usi) el.classList.add("selected");
      if (options.some((m) => m.to.equals(sq)))
        el.classList.add("target", piece ? "capture" : "empty");
      const name = piece ? glyph(piece.type) : "";
      el.setAttribute(
        "aria-label",
        sq.file +
          ranks[sq.rank - 1] +
          (piece ? " " + label(piece.color) + " " + name : ""),
      );
      el.dataset.square = sq.usi;
      if (piece) {
        const stone = node("span", "", "stone");
        if (piece.color !== bottom) stone.classList.add("flip");
        if ("と杏圭全馬龍".includes(name)) stone.classList.add("prom");
        const b = node("b");
        b.append(node("i", name));
        stone.append(b);
        el.append(stone);
      }
      return el;
    }),
  );
  for (const [id, c] of [
    ["upper", reverseColor(bottom)],
    ["lower", bottom],
  ]) {
    const area = $(id);
    area.classList.toggle("active", p.color === c && screen === "live");
    area.replaceChildren(
      node(
        "strong",
        (c === "black" ? "▲ " : "△ ") + (bottom === c ? "あなた" : "CPU"),
      ),
    );
    for (const t of [...handPieceTypes].reverse()) {
      const n = p.hand(c).count(t);
      if (!n) continue;
      const el = button(glyph(t), selection === t ? "selected" : "", () =>
        select(t === selection ? null : t),
      );
      if (n > 1) el.append(node("sup", n));
      el.disabled = screen !== "live" || c !== bottom || !human();
      area.append(el);
    }
    if (area.childElementCount === 1) area.append(node("small", "持ち駒なし"));
  }
}
function play(move) {
  if (!ongoing() || !record.append(move)) return;
  game.moves.push(move.usi);
  index = game.moves.length;
  selection = null;
  options = [];
  save();
  advance();
}
function advance() {
  const p = record.position;
  if (record.repetition) {
    const loser = record.perpetualCheck;
    return finish(
      loser ? reverseColor(loser) : null,
      loser ? "連続王手" : "千日手",
    );
  }
  if (!hasMove(p))
    return finish(reverseColor(p.color), p.checked ? "詰み" : "合法手なし");
  if (judgeJishogiDeclaration("general27", p, p.color) === "win")
    return finish(p.color, "入玉宣言勝ち");
  if (screen === "live") render();
  queueAnalysis();
  if (!human()) cpuTurn();
}
async function cpuTurn() {
  const token = ++epoch;
  const p = record.position;
  const since = performance.now();
  function respond(usi) {
    if (epoch !== token) return;
    if (usi === "resign") return finish(game.side, "CPU投了");
    if (usi === "win") return finish(p.color, "入玉宣言勝ち");
    const m = p.createMoveByUSI(usi);
    if (m && p.isValidMove(m)) play(m);
    else error();
  }
  function error() {
    if (epoch !== token) return;
    notice(
      "CPUの思考に失敗しました。再読み込みするとこの局面から再開できます。",
    );
  }
  try {
    const moves = await Promise.race([
      lookup(p, game.book),
      new Promise((_, reject) => setTimeout(reject, 1500)),
    ]);
    if (epoch !== token) return;
    if (moves.length) {
      setTimeout(
        () => respond(moves[0]),
        Math.max(0, 520 - (performance.now() - since)),
      );
      return;
    }
  } catch {
    if (epoch !== token) return;
    notice("定跡を読み込めなかったため、この局面は通常探索で指します。");
  }
  cpu.run(
    positionCommand(index),
    opponent(game.level),
    (rows, best) => {
      const move = choose(rows, best, game.level);
      setTimeout(
        () => respond(move),
        Math.max(0, 520 - (performance.now() - since)),
      );
    },
    null,
    error,
    Math.max(1, 9800 - (performance.now() - since)),
  );
}
async function storeFinal() {
  saving = true;
  $("again").disabled = true;
  $("history").disabled = true;
  try {
    await archive(game);
  } catch {
    notice(
      "履歴の保存に失敗しました。空き容量を確保して再読み込みしてください。",
    );
    return;
  } finally {
    saving = false;
    $("history").disabled = false;
  }
  $("again").disabled = false;
}
function finish(winner, reason) {
  if (!ongoing()) return;
  epoch++;
  cpu.stop();
  stopAnalysis();
  game.finished = Date.now();
  game.result = !winner ? "引き分け" : winner === game.side ? "勝ち" : "負け";
  game.reason = reason;
  if (reason === "詰み" || reason === "合法手なし")
    game.scores[index] = {
      unit: "end",
      text: reason,
      score: winner === "black" ? 1 : -1,
    };
  save();
  const stored = storeFinal();
  if (screen !== "archive") openReview(game, index);
  else
    stored.then(() => {
      if (screen === "archive") historyView();
    });
}
function mark() {
  if (!ongoing()) return;
  const ply = game.moves.length;
  if (!game.marks.includes(ply)) {
    game.marks.push(ply);
    save();
  }
  flash("要検討・" + ply + "手目");
  renderInfo();
}
function flash(text, bad = false) {
  clearTimeout(flashTimer);
  $("flash").textContent = text;
  $("flash").className = bad ? "bad" : "";
  flashTimer = setTimeout(() => ($("flash").textContent = ""), 1300);
}
function normalized(row, ply) {
  return { ...row, score: row.score * (ply % 2 ? -1 : 1) };
}
function format(row) {
  if (!row) return "—";
  if (row.unit === "end") return row.text;
  if (row.unit === "mate")
    return (row.score > 0 ? "先手" : "後手") + "に詰み筋";
  return (row.score > 0 ? "+" : "") + row.score;
}
function scoreAt(ply) {
  return provisional[ply] || game.scores[ply] || game.drafts[ply];
}
function grade(ply) {
  if (ply < 1 || ply % 2 !== (game.side === "black" ? 1 : 0)) return;
  const before = scoreAt(ply - 1),
    after = scoreAt(ply);
  if (!before || !after) return;
  if (before.pv?.[0] === game.moves[ply - 1]) return "最善手";
  const sign = game.side === "black" ? 1 : -1;
  const value = (row) =>
    sign * (row.unit === "cp" ? row.score : Math.sign(row.score) * 100000);
  const loss = value(before) - value(after);
  if (loss >= 300) return "悪手";
  if (loss >= 120) return "疑問手";
  if (loss <= 40 && loss >= -80) return "好手";
}
let flashed = -1;
function stopAnalysis() {
  evaluator.stop();
  searching = null;
}
function queueAnalysis() {
  if (!game || (!ongoing() && screen !== "review")) return;
  const missing = Array.from(
    { length: game.moves.length + 1 },
    (_, i) => i,
  ).filter(
    (i) => !game.scores[i] && !failed.has(i) && (ongoing() || i !== index),
  );
  // Obtain one usable score per position before spending the remaining time refining.
  const fresh = missing.find((i) => !game.drafts[i]);
  const ply = fresh ?? missing.at(-1);
  if (searching !== null) {
    if (fresh === undefined || fresh === searching || !game.drafts[searching])
      return;
    stopAnalysis();
  }
  if (ply === undefined) return;
  searching = ply;
  function update(rows, complete) {
    const row = rows[0];
    if (row) {
      const result = normalized(row, ply);
      if (complete) {
        game.scores[ply] = result;
        delete game.drafts[ply];
        delete provisional[ply];
        if (ongoing()) save();
        else
          archive(game).catch(() => notice("解析結果を保存できませんでした。"));
      } else {
        if (!game.drafts[ply] || result.depth >= game.drafts[ply].depth)
          provisional[ply] = result;
        if (result.depth >= 7 && !game.drafts[ply]) {
          game.drafts[ply] = result;
          if (ongoing()) save();
        }
      }
    }
    if (screen === "live" || screen === "review") renderInfo();
    if (screen === "live" && game.effects) {
      const mine =
        index % 2 === (game.side === "black" ? 1 : 0) ? index : index - 1;
      const verdict = grade(mine);
      if (
        verdict &&
        mine > flashed &&
        Math.min(scoreAt(mine - 1).depth, scoreAt(mine).depth) >= 7
      ) {
        flashed = mine;
        flash(verdict, verdict === "悪手" || verdict === "疑問手");
      }
    }
    if (complete) {
      if (!row) failed.add(ply);
      searching = null;
    }
    queueAnalysis();
  }
  evaluator.run(
    positionCommand(ply),
    analysis,
    (r) => update(r, true),
    (r) => update(r, false),
    () => update([], true),
  );
}
function render() {
  drawBoard();
  if (screen === "setup") return;
  $("meta").textContent = description(game);
  $("turn").textContent =
    screen === "live"
      ? (human() ? "あなたの手番" : "CPU 思考中") +
        (record.position.checked ? " ・ 王手" : "")
      : game.result + " ・ " + game.reason;
  $("ply").textContent = index + "手目";
  if (screen === "review") {
    $("begin").disabled = $("prev").disabled = !index;
    $("end").disabled = $("next").disabled = index === game.moves.length;
    $("pins").replaceChildren(
      ...game.marks.map((i) => button("⚑ " + i + "手目", "pin", () => seek(i))),
    );
  }
  renderInfo();
}
function renderInfo() {
  const item = scoreAt(index);
  $("score").textContent = format(item);
  $("advantage").style.width =
    (item
      ? item.unit === "cp"
        ? 50 + 50 * Math.tanh(item.score / 1000)
        : item.score > 0
          ? 100
          : 0
      : 50) + "%";
  const marked = game.marks.includes(index);
  $("mark").classList.toggle("on", marked);
  $("mark").textContent = marked ? "⚑ 要検討・記録済み" : "⚑ 要検討";
  const judgement = grade(index);
  $("comment").textContent =
    (screen === "review" || game.effects) && judgement ? judgement : "";
  $("comment").className = ["悪手", "疑問手"].includes(judgement) ? "bad" : "";
  $("pending").textContent = game.scores[index]
    ? ""
    : failed.has(index)
      ? "未取得"
      : item
        ? "暫定評価"
        : "解析中";
  const list = $("moves");
  if (
    list.dataset.id !== game.id ||
    list.childElementCount !== game.moves.length + 1 ||
    list.dataset.mode !== screen
  ) {
    const p = new Position();
    const rows = [
      "開始局面",
      ...game.moves.map((usi) => {
        const m = p.createMoveByUSI(usi);
        const title = formatMove(p, m, { compatible: true });
        p.doMove(m);
        return title;
      }),
    ];
    list.replaceChildren(
      ...rows.map((title, i) => {
        const el = button("", "item", () => seek(i));
        el.disabled = screen !== "review";
        el.append(node("small", i), node("b", title), node("span"));
        return el;
      }),
    );
    list.dataset.id = game.id;
    list.dataset.mode = screen;
  }
  for (let i = 0; i < list.children.length; i++) {
    const row = list.children[i];
    row.classList.toggle("on", i === index);
    row.lastChild.textContent =
      (game.marks.includes(i) ? "⚑ " : "") + format(scoreAt(i));
  }
  const active = list.children[index];
  if (list.dataset.active !== game.id + index + screen) {
    list.scrollTop = active.offsetTop - list.clientHeight / 2;
    list.dataset.active = game.id + index + screen;
  }
}
function openReview(g, ply) {
  game = g;
  game.drafts ??= {};
  provisional = {};
  failed.clear();
  index = ply;
  record = buildRecord(g, ply);
  change("review");
  seek(ply);
}
function seek(ply) {
  if (screen !== "review") return;
  review.stop();
  index = ply;
  if (searching === ply) stopAnalysis();
  queueAnalysis();
  record = buildRecord(game, ply);
  render();
  const lines = $("lines");
  lines.textContent = "解析中…";
  if (game.scores[ply]?.unit === "end") {
    lines.textContent = "終局";
    return;
  }
  function show(rows, final = false) {
    if (!rows.length) {
      if (final) {
        lines.textContent = "候補手なし";
        failed.add(ply);
        renderInfo();
      }
      return;
    }
    const result = normalized(rows[0], ply);
    if (!game.scores[ply]) provisional[ply] = result;
    if (final) {
      if (!game.scores[ply]) game.scores[ply] = result;
      delete game.drafts[ply];
      delete provisional[ply];
      archive(game).catch(() => notice("解析結果を保存できませんでした。"));
    }
    renderInfo();
    lines.replaceChildren(
      ...rows.map((row) => {
        const p = record.position.clone();
        const notation = [];
        for (const code of row.pv.slice(0, 8)) {
          const m = p.createMoveByUSI(code);
          if (!m || !p.isValidMove(m)) break;
          notation.push(formatMove(p, m, { compatible: true }));
          p.doMove(m);
        }
        const line = node("p");
        line.append(
          node("b", format(normalized(row, ply)) + "　"),
          notation.join(" "),
        );
        return line;
      }),
    );
  }
  review.run(
    positionCommand(ply),
    { ...analysis, count: 3 },
    (r) => show(r, true),
    (r) => show(r),
    () => {
      lines.textContent = "解析失敗。局面を選び直してください。";
    },
  );
}
async function historyView() {
  change("archive");
  const current = ongoing() ? game : null;
  const games = await list().catch(() => {
    notice("履歴の読み込みに失敗しました。");
    return [];
  });
  if (screen !== "archive") return;
  $("total").textContent = games.length + "局";
  const rows = games.map((g) => {
    const el = button("", "game", () => openReview(g, g.moves.length));
    el.append(node("b", g.result));
    const info = node("span", description(g));
    info.append(
      node("br"),
      node(
        "small",
        new Date(g.finished).toLocaleString("ja-JP") +
          " ・ " +
          g.moves.length +
          "手 ・ ⚑ " +
          g.marks.length,
      ),
    );
    if (current) el.disabled = true;
    el.append(info, node("span", "›"));
    return el;
  });
  if (current)
    rows.unshift(
      button("対局に戻る（対局終了後に履歴を再生できます）", "item", () =>
        change("live"),
      ),
    );
  if (!games.length)
    rows.push(node("p", "終局するとここに棋譜が保存されます。"));
  $("games").replaceChildren(...rows);
}
$("home").onclick = () => (ongoing() ? change("live") : setup());
$("history").onclick = historyView;
$("start").onclick = () => {
  flashed = -1;
  notice();
  start();
};
$("mark").onclick = mark;
$("resign").onclick = () => {
  if (confirm("投了して棋譜を保存しますか？"))
    finish(reverseColor(game.side), "投了");
};
$("black").onclick = () => orient("black");
$("white").onclick = () => orient("white");
$("again").onclick = setup;
$("begin").onclick = () => seek(0);
$("end").onclick = () => seek(game.moves.length);
$("prev").onclick = () => seek(index - 1);
$("next").onclick = () => seek(index + 1);
levels.forEach((text, i) => $("level").add(new Option(text, String(i))));
$("level").value = "3";
for (const [id, text] of [
  ["random", "ランダム（対局ごと）"],
  ...Object.entries(books),
  ["none", "定跡なし"],
])
  $("book").add(new Option(text, id));
for (const [id, name] of Object.entries(extras))
  $("extra").add(new Option(name, id));
function setSource() {
  const file = downloads[$("extra").value];
  $("upstream").hidden = !file;
  if (file)
    $("upstream").href =
      "https://github.com/yaneurao/YaneuraOu/releases/download/" + file.path;
  $("importStatus").textContent = "";
}
$("extra").onchange = setSource;
setSource();
const extraIds = new Set();
function addExtra(id) {
  if (extraIds.has(id)) return;
  extraIds.add(id);
  $("book").add(new Option(extras[id], id));
}
imported()
  .then((ids) => ids.forEach(addExtra))
  .catch(() => {
    $("importStatus").textContent = "追加定跡を読み込めません。";
  });
$("db").onchange = async () => {
  const file = $("db").files[0];
  if (!file) return;
  const id = $("extra").value;
  $("start").disabled = true;
  $("db").disabled = true;
  $("extra").disabled = true;
  $("importStatus").textContent = "端末内で読み込み中…";
  try {
    await importFile(id, file);
    addExtra(id);
    $("book").value = id;
    $("importStatus").textContent = extras[id] + "を登録しました。";
  } catch (error) {
    $("importStatus").textContent = error.message;
  } finally {
    $("start").disabled = false;
    $("extra").disabled = false;
    $("db").disabled = false;
    $("db").value = "";
  }
};
orient(side);
const previous = restore();
if (previous?.result) {
  game = previous;
  storeFinal();
  openReview(game, game.moves.length);
} else if (previous) resume(previous);
else setup();
$("download").disabled = true;
if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("./sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then(async () => {
      $("offline").textContent =
        "本体とAIはオフライン利用可能。定跡は使用時に取得します。";
      $("download").disabled = false;
      if ((await (await caches.open("jyuku-books-v2")).keys()).length === 16)
        $("offline").textContent =
          "本体・AI・新ペタショック定跡を保存済みです。";
      $("download").onclick = async () => {
        $("download").disabled = true;
        try {
          await cacheBooks(
            (n) => ($("offline").textContent = "定跡を保存中 " + n + "%"),
          );
          $("offline").textContent = "新ペタショック定跡を保存しました。";
        } catch {
          $("offline").textContent =
            "保存できませんでした。通信と空き容量をご確認ください。";
        } finally {
          $("download").disabled = false;
        }
      };
    })
    .catch(() => {
      $("offline").textContent = "オフライン準備に失敗しました。";
    });
}
