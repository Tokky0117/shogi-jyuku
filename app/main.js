import { materials, results, tally, lost500 } from "./results.js";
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
  lookup,
  hasBookPosition,
  cacheBooks,
  bookCache,
  partitions,
} from "./books";
import { strategies } from "./strategies";
const strategyName = (id) =>
  strategies[id] || (id === "none" ? "定跡なし" : "おまかせ");
import { Search, levels, opponent, choose } from "./search.js";
import {
  discard,
  restore,
  snapshot,
  archive,
  list,
  loadGame,
  backup,
  mergeGames,
} from "./storage.js";
import { Analyst, LiveAnalyst, grade, value } from "./analysis.js";
import {
  settled,
  positionValue,
  reuseCandidateValue,
  validBookSet,
  validBookValue,
} from "./judgment.js";
import { gestureMs } from "./motion.js";
import { animate, reduceMotion } from "./actor.js";
import { rivals, opening, dress } from "./rivals.js";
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
const cpu = new Search();
let flipped = false,
  wheelTimer,
  selectedMove,
  dragId;
let game,
  record,
  screen,
  index = 0,
  side = "black",
  rival = 0,
  selection = null,
  options = [],
  epoch = 0,
  actor,
  analyst,
  flashed = -1,
  flashTimer,
  idleTimer,
  saveTimer,
  noticeTimer,
  generation = 0,
  variation = null,
  task,
  taskList = [],
  solving = false,
  route,
  currentGames = [];
const ongoing = () => game && !game.result;
const human = () =>
  game &&
  (screen === "tasks" || record.position.color === game.side) &&
  ((screen === "live" && ongoing()) || (screen === "tasks" && solving));
const person = (g) => rivals[g.rival]?.[0] || "CPU";
const about = (g) => person(g) + " " + levels[g.level];
function notice(text = "") {
  clearTimeout(noticeTimer);
  $("notice").textContent = text;
  $("notice").hidden = !text;
  if (text) noticeTimer = setTimeout(() => notice(), 4000);
}
function save() {
  clearTimeout(saveTimer);
  saveTimer = null;
  if (!game || !["review", "live"].includes(screen)) return;
  if (game.result)
    return archive(game).catch(() => notice("棋譜を保存できませんでした"));
  try {
    snapshot(game);
  } catch {
    notice("一時保存できませんでした");
  }
}
function delayedSave() {
  if (!saveTimer) saveTimer = setTimeout(save, 750);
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

const analysisOptions = {
  count: pvCount,
  book: (ply, g) => lookup(buildRecord(g, ply).position),
};
function pvCount(ply, source = game) {
  const p = buildRecord(source, ply).position;
  let count = 0;
  for (const from of [
    ...p.board.listSquaresByColor(p.color),
    ...handPieceTypes.filter((t) => p.hand(p.color).count(t)),
  ]) {
    count += legalFrom(p, from).length;
    if (count >= 3) return 3;
  }
  return count;
}
function navigate(page, params = {}, replace = false) {
  const hash = "#" + new URLSearchParams({ page, ...params });
  history[replace ? "replaceState" : "pushState"](null, "", hash);
  routePage();
}
function change(view) {
  screen = view;
  const playing = ["live", "review", "tasks"].includes(view);
  document.body.dataset.view = view;
  for (const el of document.querySelectorAll("#app > section"))
    el.hidden = el.id !== (playing ? "table" : view);
  if (!playing) return;
  $("table").dataset.skin = materials[game.rival] || "hinoki";
  if (view === "live") {
    $("stage").append($("upper"));
    $("livePanel").prepend($("lower"));
  } else {
    $("above").append($("upper"));
    $("below").prepend($("lower"));
  }
  for (const [id, name] of Object.entries({
    stage: "live",
    reviewTop: "review",
    rail: "review",
    taskTop: "tasks",
    livePanel: "live",
    reviewPanel: "review",
    taskPanel: "tasks",
  }))
    $(id).hidden = view !== name;
}
let remaining, bookMarker;
function leave(nextPage) {
  clearTimeout(wheelTimer);
  $("outcome").close();
  flipped = false;
  dragId = null;
  bookMarker = null;
  if (screen === "live" || screen === "review") save();
  if (nextPage === "review" || nextPage === "live" || nextPage === "tasks") {
    remaining?.pause();
    remaining = null;
  } else if (screen === "review" && analyst && game?.result) {
    // Finish marked positions and mistakes while browsing the index.
    const g = game;
    remaining = analyst;
    remaining.pause();
    remaining.update = (_, done) => {
      if (done)
        archive(g).catch(() => notice("解析結果を保存できませんでした"));
    };
    remaining.focus(-1, false);
    analyst = null;
  }
  analyst?.pause();
  analyst = null;
  cpu.stop();
  epoch++;
  clearTimeout(flashTimer);
  clearTimeout(idleTimer);
  actor?.destroy();
  actor = null;
  $("table").inert = false;
  $("stage").className = "";
  delete $("stage").dataset.verdict;
  $("promote").close();
  notice();
  game = record = variation = selection = null;
  options = [];
}
function filters() {
  return Object.fromEntries(
    [...route].filter(([k]) => ["tab", "book", "p"].includes(k)),
  );
}
async function routePage() {
  const token = ++generation;
  route = new URLSearchParams(location.hash.slice(1));
  const name = route.get("page");
  leave(name);
  try {
    if (name === "settings") return change("settings");
    if (name === "setup") return setup();
    if (name === "live") {
      const data = restore();
      if (data && !data.result) return resume(data);
      return navigate("title", {}, true);
    }
    if (name === "archive" || name === "tasks" || name === "review") {
      if (name === "review") {
        const data = await loadGame(route.get("id") || "");
        if (token !== generation) return;
        if (data)
          return openReview(
            data,
            Math.min(
              data.moves.length,
              Math.max(0, parseInt(route.get("ply")) || 0),
            ),
          );
        return navigate("archive", filters(), true);
      }
      const games = await list();
      if (token !== generation) return;
      if (name === "tasks") return await showHomework(games, token);
      currentGames = games;
      change("archive");
      renderArchive();
      return;
    }
    change("title");
  } catch (err) {
    console.error(err);
    change("title");
    notice("対局データを読み込めませんでした");
  }
}
function setup() {
  change("setup");
  const existing = restore(),
    saved = existing && !existing.result;
  $("config").hidden = !!saved;
  $("resumeInfo").hidden = !saved;
  $("start").textContent = saved ? "対局を再開" : "対局開始";
  if (saved) {
    const img = node("div", "", "savedImg");
    dress(img, existing.rival, existing.level);
    $("resumeInfo").replaceChildren(
      img,
      node("h3", about(existing)),
      node(
        "p",
        strategyName(existing.book) + "　" + existing.moves.length + "手目",
      ),
    );
    return;
  }
  orient(side);
  showRival(rival);
}
function showRival(id) {
  rival = (id + 8) % 8;
  const [name, type, book] = rivals[rival];
  $("rivalName").textContent = name;
  const material = materials[rival];
  $("material").dataset.skin = material;
  $("material").replaceChildren(
    stone("王"),
    node("span", sets[material] + "の盤と駒"),
  );
  $("style").textContent = type + (book ? "　" + strategies[book] : "");
  dress($("profile"), rival, +$("level").value);
  $("roster").replaceChildren(
    ...rivals.map(([name], i) => {
      const b = button(name, "", () => showRival(i));
      b.setAttribute("aria-pressed", i === rival);
      return b;
    }),
  );
}
function orient(color) {
  side = color;
  for (const c of ["black", "white"])
    $(c).setAttribute("aria-pressed", c === side);
}
async function start() {
  navigator.storage?.persist?.().catch(() => {});
  const saved = restore();
  if (saved?.result) {
    $("start").disabled = true;
    try {
      await archive(saved, true);
    } catch {
      return notice("前の棋譜を保存できないため開始できません");
    } finally {
      $("start").disabled = false;
    }
    if (screen !== "setup" || restore()) return;
  }
  if (!saved || saved.result) {
    try {
      snapshot({
        id: crypto.randomUUID(),
        side,
        level: +$("level").value,
        rival,
        book: opening(rival),
        effects: $("effects").checked,
        moves: [],
        marks: [],
        scores: {},
        started: Date.now(),
      });
    } catch {
      notice("一時保存できませんでした");
      return;
    }
  }
  navigate("live");
}
function blink() {
  if (!game?.effects || screen !== "live") return;
  idleTimer = setTimeout(
    () => {
      $("stage").classList.add("blink");
      idleTimer = setTimeout(() => {
        $("stage").classList.remove("blink");
        blink();
      }, 140);
    },
    2800 + Math.random() * 3100,
  );
}
function resume(data) {
  game = data;
  record = buildRecord(game);
  index = flashed = game.moves.length;
  change("live");
  const moving = game.effects && !reduceMotion();
  dress($("backdrop"), game.rival, game.level);
  if (moving) actor = animate($("backdrop"), game.rival, game.level);
  $("stage").classList.toggle("moving", moving && !actor);
  const tendency = rivals[game.rival]?.[1] || "";
  $("table").dataset.rival = game.rival;
  $("name").textContent = person(game);
  $("strength").textContent = levels[game.level];
  $("tendency").textContent = tendency
    .replace(/(急戦|持久戦)派$/, "")
    .replace("バランス派", "・バランス");
  $("opening").setAttribute("aria-label", tendency);
  $("trait").style.display = /急戦|持久戦/.test(tendency) ? "" : "none";
  $("sword").style.display = tendency.includes("急戦") ? "" : "none";
  $("shield").style.display = tendency.includes("持久戦") ? "" : "none";
  if (moving && !actor) blink();
  analyst = new LiveAnalyst(game, update, analysisOptions);
  advance();
}
function select(from) {
  selection = from;
  options = from ? legalFrom(record.position, from) : [];
  drawBoard();
}
function clickSquare(square) {
  if (!human()) return;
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
// One visual component for squares, hand pieces and settings previews.
function stone(name, flip = false) {
  const face = node("span", "", "stone");
  face.classList.toggle("flip", flip);
  face.classList.toggle("prom", "と杏圭全馬龍".includes(name));
  const b = node("b");
  b.append(node("i", name));
  face.append(b);
  return face;
}
function drawBoard() {
  const p = record.position;
  const bottom =
    screen === "tasks"
      ? task.side
      : flipped
        ? reverseColor(game.side)
        : game.side;
  for (const [id, color] of [
    ["topName", reverseColor(bottom)],
    ["bottomName", bottom],
  ]) {
    $(id).textContent =
      (color === "black" ? "▲" : "△") +
      (color === game.side ? "あなた" : person(game));
    $(id).ariaLabel =
      label(color) + " " + (color === game.side ? "あなた" : person(game));
  }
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
      if (options.some((m) => m.to.equals(sq))) {
        el.classList.add("target");
        if (piece) el.classList.add("capture");
      }
      const name = piece ? glyph(piece.type) : "";
      el.setAttribute(
        "aria-label",
        sq.file +
          ranks[sq.rank - 1] +
          (piece ? " " + label(piece.color) + " " + name : ""),
      );
      el.dataset.square = sq.usi;
      if (piece) el.append(stone(name, piece.color !== bottom));
      return el;
    }),
  );
  for (const [id, c] of [
    ["upper", reverseColor(bottom)],
    ["lower", bottom],
  ]) {
    const area = $(id);
    area.classList.toggle("active", p.color === c && screen === "live");
    area.replaceChildren();
    for (const t of [...handPieceTypes].reverse()) {
      const n = p.hand(c).count(t);
      if (!n) continue;
      const el = button("", selection === t ? "selected" : "", () =>
        select(t === selection ? null : t),
      );
      el.setAttribute("aria-label", glyph(t) + n + "枚");
      el.append(stone(glyph(t), c !== bottom));
      if (n > 1) el.append(node("sup", n));
      el.disabled = c !== bottom || !human();
      area.append(el);
    }
  }
}
function play(move) {
  if (screen === "tasks") return answer(move);
  if (!ongoing() || !record.append(move)) return;
  const since = performance.now();
  game.moves.push(move.usi);
  index = game.moves.length;
  reuseCandidateValue(game, index);
  selection = null;
  options = [];
  save();
  advance(since);
}
function advance(since = performance.now()) {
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
  if (human()) analyst.playerTurn(index);
  render();
  reactToMove();
  if (!human()) cpuTurn(since);
}
async function cpuTurn(since) {
  const token = ++epoch;
  const p = record.position;
  const evaluator = analyst;
  const level = game.level;
  const valid = () => epoch === token && screen === "live" && ongoing();
  // Leave a small margin for stopping workers, persisting and applying the move.
  const evaluation = evaluator.cpuTurn(index, since + 9700);
  const decide = async () => {
    // 自作定跡は差し替えまで参照しない。
    let base;
    if (game.book !== "none") {
      let timer;
      try {
        const moves = await Promise.race([
          lookup(p, "peta"),
          new Promise((_, reject) => {
            timer = setTimeout(
              reject,
              Math.max(0, Math.min(1500, since + 9800 - performance.now())),
            );
          }),
        ]);
        const row = moves[0];
        if (row) base = { move: row.pv[0], score: row.score };
      } catch {
        if (valid()) notice("定跡を取得できないため通常探索を使います。");
      } finally {
        clearTimeout(timer);
      }
    }
    if (!valid()) return;
    const settings = opponent(level);
    if (base) {
      settings.book = { sfen: p.getSFEN(index + 1), base };
      settings.count = 1;
    }
    return new Promise((resolve) =>
      cpu.run(
        positionCommand(index),
        settings,
        (rows, best) => resolve(choose(rows, best, level)),
        null,
        () => resolve(undefined),
        Math.max(1, 9800 - (performance.now() - since)),
      ),
    );
  };
  const [usi] = await Promise.all([
    decide().catch(() => {
      if (valid()) cpu.stop();
    }),
    evaluation.catch(() => {
      if (valid()) evaluator.pause();
    }),
  ]);
  if (!valid()) return;
  const delay = 520 - (performance.now() - since);
  if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
  if (!valid()) return;
  if (usi === "resign") return finish(game.side, "CPU投了");
  if (usi === "win") return finish(p.color, "入玉宣言勝ち");
  const move = usi && p.createMoveByUSI(usi);
  if (move && p.isValidMove(move)) play(move);
  else
    notice(
      "CPUの思考に失敗しました。再読み込みするとこの局面から再開できます。",
    );
}

async function finish(winner, reason) {
  if (!ongoing()) return;
  const token = ++epoch,
    g = game;
  cpu.stop();
  analyst.pause();
  clearTimeout(saveTimer);
  saveTimer = null;
  g.finished = Date.now();
  g.result = !winner ? "引き分け" : winner === g.side ? "勝ち" : "負け";
  g.reason = reason;
  if (reason === "詰み" || reason === "合法手なし")
    g.scores[index] = {
      unit: "end",
      text: reason,
      score: winner === "black" ? 1 : -1,
    };
  try {
    snapshot(g);
  } catch {
    /* Still try the independent IndexedDB write. */
  }
  try {
    await archive(g);
  } catch {
    notice("棋譜の保存に失敗しました");
    return;
  }
  if (token !== epoch) return;
  if (actor && winner) {
    clearTimeout(flashTimer);
    $("table").inert = true;
    drawBoard();
    $("last").textContent = reason;
    delete $("stage").dataset.verdict;
    await actor.outcome(winner !== g.side);
  }
  if (token !== epoch) return;
  drawBoard();
  $("outcomeTitle").textContent = g.result;
  $("outcomeSummary").textContent =
    about(g) +
    "　" +
    index +
    "手 " +
    reason +
    (g.startPly != null ? "（途中局面から）" : "");
  $("outcome").showModal();
}
$("outcome").oncancel = (e) => e.preventDefault();
$("analyze").onclick = () =>
  navigate("review", { id: game.id, ply: index }, true);
$("toTitle").onclick = () => navigate("title", {}, true);
$("rematch").onclick = () => launch(game.startPly);
$("practice").onclick = () => launch(index);
function launch(startPly) {
  try {
    if (restore()) return notice("中断中の対局を終了してから開始してください");
    const moves = game.moves.slice(0, startPly ?? 0);
    if (variation) moves.push(...variation.moves.slice(0, variation.step));
    const next = {
      id: crypto.randomUUID(),
      side: game.side,
      level: game.level,
      rival: game.rival ?? 0,
      effects: game.effects !== false,
      book: game.book ?? opening(game.rival ?? 0),
      moves,
      marks: [],
      scores: {},
      started: Date.now(),
    };
    if (startPly != null) {
      const r = buildRecord(next);
      if (
        r.repetition ||
        !hasMove(r.position) ||
        judgeJishogiDeclaration("general27", r.position, r.position.color) ===
          "win"
      )
        return notice("終局した局面からは開始できません");
      next.startPly = moves.length;
      next.scores = Object.fromEntries(
        Object.entries(game.scores).filter(([p]) => +p <= startPly),
      );
    }
    snapshot(next);
  } catch {
    if ($("outcome").open)
      $("outcomeSummary").textContent = "対局を開始できませんでした";
    else notice("対局を開始できませんでした");
    return;
  }
  navigate("live", {}, true);
}
function mark() {
  if (!ongoing()) return;
  if (!game.marks.includes(index)) {
    game.marks.push(index);
    save();
    analyst.schedule();
  }
  renderLive();
}
function format(row) {
  if (!row) return "—";
  if (row.unit === "end") return row.text;
  if (row.unit === "mate")
    return (row.score > 0 ? "先手" : "後手") + "に詰み筋";
  return (row.score > 0 ? "+" : "") + row.score;
}

function update(ply, done) {
  if (!analyst) return;
  if (done) save();
  else delayedSave();
  if (screen === "review") {
    renderInfo();
    return;
  }
  if (screen !== "live") return;
  renderLive();
  reactToMove();
}
function reactToMove() {
  const mine =
    index % 2 === (game.side === "black" ? 1 : 0) ? index : index - 1;
  const verdict = grade(game, mine);
  if (!game.effects || mine <= flashed || !verdict) return;
  flashed = mine;
  const mood =
    verdict === "悪手" ? "smile" : verdict === "疑問手" ? "" : "surprise";
  const stage = $("stage");
  stage.classList.remove("smile", "surprise");
  if (mood) {
    stage.classList.add(mood);
    actor?.react(verdict === "好手");
  }
  stage.dataset.verdict = verdict;
  $("last").textContent = verdict;
  clearTimeout(flashTimer);
  flashTimer = setTimeout(
    () => {
      stage.classList.remove("smile", "surprise");
      delete stage.dataset.verdict;
      renderLive();
    },
    actor && mood ? gestureMs : 1700,
  );
}
// Membership belongs to the visible position, not the score's source.
// Check even for stable evaluations and variation boards. Reuse the same
// shard cache as analysis; a stale lookup can never mark a different board.
function bookStar() {
  const sfen = record.position.sfen.split(" ").slice(0, 3).join(" ");
  const known =
    (!variation || variation.step === 0) && !!game.scores[index]?.book;
  if (bookMarker?.sfen !== sfen) {
    const state = (bookMarker = { sfen, hit: known });
    if (!known)
      hasBookPosition(sfen)
        .then((hit) => {
          if (bookMarker !== state || !hit) return;
          state.hit = true;
          if (screen === "live") renderLive();
          else if (screen === "review") renderInfo();
        })
        .catch(() => {}); // No marker for an unconfirmed position.
  }
  if (known) bookMarker.hit = true;
  return bookMarker.hit ? "★ " : "";
}
const exitWithoutRecord = () =>
  game.startPly == null && game.moves.length <= 20;
function renderLive() {
  $("resign").textContent = exitWithoutRecord() ? "終了" : "投了";
  if (!$("stage").dataset.verdict)
    $("last").textContent = record.position.checked ? "王手" : "";
  const s = positionValue(game, index);
  if (s) actor?.score(value(s) * (game.side === "black" ? -1 : 1));
  const score = $("liveEval");
  score.textContent =
    (s?.book ? "先手の定跡値 " : "先手の評価値 ") +
    bookStar() +
    format(s) +
    (s?.inherited ? "（引継ぎ）" : "");
  score.classList.toggle("compact", score.textContent.length > 14);
  const flag = game.marks.includes(index);
  $("mark").ariaLabel = flag ? "要検討に記録済み" : "要検討";
  $("mark").setAttribute("aria-pressed", flag);
}
function render() {
  drawBoard();
  if (screen === "live") renderLive();
  if (screen === "review") renderInfo();
}
function openReview(data, ply) {
  game = data;
  change("review");
  $("result").textContent = game.result;
  $("flipBoard").setAttribute("aria-pressed", false);
  game.marks.sort((a, b) => a - b);
  $("oppText").textContent = about(game);
  dress($("still"), game.rival, game.level);
  const p = new Position();
  const titles = [
    "開始局面",
    ...game.moves.map((usi) => {
      const move = p.createMoveByUSI(usi);
      const name = formatMove(p, move, { compatible: true });
      p.doMove(move);
      return name;
    }),
  ];
  $("moves").replaceChildren(
    ...titles.map((name, i) => {
      const b = button(
        (i ? i + " " : "") + name + (i === game.startPly ? " 開始" : ""),
        "move",
        () => centerMove(i),
      );
      b.dataset.ply = i;
      if (game.marks.includes(i)) {
        b.classList.add("marked");
        b.setAttribute("aria-label", b.textContent + " 要検討");
      }
      return b;
    }),
  );
  analyst = new Analyst(game, update, analysisOptions);
  seek(ply);
}
function centerMove(ply = index) {
  const moves = $("moves");
  const row = moves.firstElementChild;
  if (!row || screen !== "review") return;
  const h = row.getBoundingClientRect().height;
  moves.style.setProperty(
    "--gutter",
    Math.max(0, (moves.clientHeight - h) / 2) + "px",
  );
  moves.scrollTop = h * ply;
  scheduleWheel();
}
function scheduleWheel() {
  clearTimeout(wheelTimer);
  if (screen !== "review" || !game) return;
  const moves = $("moves");
  const h = moves.firstElementChild.getBoundingClientRect().height;
  const ply = Math.min(
    game.moves.length,
    Math.max(0, Math.round(moves.scrollTop / h)),
  );
  moves.querySelector(".chosen")?.classList.remove("chosen");
  moves.children[ply].classList.add("chosen");
  if (ply !== index) wheelTimer = setTimeout(() => seek(ply), 200);
}
$("moves").onscroll = scheduleWheel;
$("flipBoard").onclick = () => {
  flipped = !flipped;
  $("flipBoard").setAttribute("aria-pressed", flipped);
  drawBoard();
};
function seek(ply) {
  if (screen !== "review" || !game || ply < 0 || ply > game.moves.length)
    return;
  clearTimeout(wheelTimer);
  selectedMove = null;
  if (saveTimer) save();
  variation = null;
  index = ply;
  record = buildRecord(game, ply);
  // Preview during a drag without restarting a search at every crossed move.
  if (dragId == null) {
    route.set("ply", ply);
    history.replaceState(null, "", "#" + route);
    analyst.focus(ply, true);
  }
  $("prev").disabled = !ply;
  $("next").disabled = ply === game.moves.length;
  $("moves").querySelector("[aria-current]")?.removeAttribute("aria-current");
  $("moves").children[index].setAttribute("aria-current", "step");
  render();
  centerMove();
}
const graphLeft = 33,
  graphRight = 7;
function plot() {
  const c = $("graph"),
    scale = window.devicePixelRatio || 1;
  const w = c.clientWidth,
    h = c.clientHeight,
    n = game.moves.length;
  if (!w || !h) return;
  c.width = w * scale;
  c.height = h * scale;
  c.setAttribute("aria-valuemax", n);
  c.setAttribute("aria-valuenow", index);
  const ctx = c.getContext("2d");
  ctx.scale(scale, scale);
  const x = (p) => graphLeft + ((w - graphLeft - graphRight) * p) / (n || 1);
  const pad = h > 100 ? 18 : 10;
  const y = (v) => h / 2 - (h / 2 - pad) * Math.min(1, Math.max(-1, v / 2000));
  const line = (a, b, d, e, color, width = 1) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(a, b);
    ctx.lineTo(d, e);
    ctx.stroke();
  };
  ctx.font = "10px system-ui";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (const v of [2000, 1000, 0, -1000, -2000]) {
    line(x(0), y(v), w, y(v), v ? "#deceaf" : "#a89071");
    ctx.fillStyle = "#6b523c";
    if (h >= 96 || !(v % 2000)) ctx.fillText(v, graphLeft - 4, y(v));
  }
  const scores = Array.from({ length: n + 1 }, (_, i) => {
    const s = positionValue(game, i);
    return s && value(s);
  });
  const bad = [];
  for (let i = 0; i <= n; i++) {
    if (scores[i] == null) continue;
    if (scores[i - 1] != null)
      line(x(i - 1), y(scores[i - 1]), x(i), y(scores[i]), "#61422a", 1.6);
    ctx.fillStyle = "#61422a";
    ctx.fillRect(x(i) - 1.3, y(scores[i]) - 1.3, 2.6, 2.6);
    if (lost500(scores[i - 1], scores[i], i)) bad.push(i);
  }
  line(x(index), 0, x(index), h, "#156592", 1.8);
  if (scores[index] != null) {
    ctx.fillStyle = "#156592";
    ctx.fillRect(x(index) - 4, y(scores[index]) - 4, 8, 8);
  }
  for (const i of bad) {
    ctx.beginPath();
    ctx.arc(x(i), y(scores[i]), 3.6, 0, 2 * Math.PI);
    ctx.fillStyle = "#bf3523";
    ctx.fill();
    ctx.strokeStyle = "#fff7e6";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  if (bad.length && h > 100) {
    ctx.fillStyle = "#9e3624";
    ctx.textBaseline = "top";
    ctx.fillText("● 500点以上の損失", w - 6, 3);
  }
  c.ariaLabel =
    "先手の評価値グラフ。500点以上の損失 " +
    (bad.length ? bad.join("、") + "手目" : "なし");
}
function scrub(e) {
  const rect = $("graph").getBoundingClientRect();
  const fraction =
    (e.clientX - rect.left - graphLeft) / (rect.width - graphLeft - graphRight);
  const ply = Math.round(
    Math.max(0, Math.min(1, fraction)) * game.moves.length,
  );
  if (index !== ply || variation) seek(ply);
  else centerMove();
}
$("graph").onpointerdown = (e) => {
  if (!e.isPrimary) return;
  analyst.pause();
  dragId = e.pointerId;
  $("graph").setPointerCapture(dragId);
  scrub(e);
};
$("graph").onpointermove = (e) => {
  if (e.pointerId === dragId) scrub(e);
};
$("graph").onlostpointercapture = () => {
  if (dragId == null) return;
  dragId = null;
  seek(index);
};
$("graph").onkeydown = (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    seek(index + (e.key === "ArrowLeft" ? -1 : 1));
  }
};
function renderInfo() {
  const direct = game.scores[index];
  const s = direct?.book && !validBookSet(direct) ? undefined : direct,
    positionScore = positionValue(game, index),
    busy = analyst.jobs.some((j) => j?.ply === index);
  const pending = $("pending");
  const done = !busy && !s?.preview && settled(s);
  const status = busy
    ? "解析中"
    : done
      ? "完了"
      : positionScore
        ? "暫定"
        : "未取得";
  pending.dataset.state = busy ? "busy" : done ? "done" : "incomplete";
  pending.textContent =
    (variation
      ? "本譜 "
      : positionScore?.inherited
        ? "引継ぎ "
        : validBookSet(s)
          ? "定跡 "
          : "") + status;
  const shown = variation?.row || positionScore;
  $("scoreTitle").textContent = variation ? "候補（先手基準）" : "先手の評価値";
  $("score").textContent = bookStar() + format(shown);
  $("comment").textContent = grade(game, index);
  $("pins").hidden = !game.marks.length;
  $("pins").textContent = "付箋へ";
  $("savePoint").setAttribute("aria-pressed", game.marks.includes(index));
  $("savePoint").lastElementChild.textContent = game.marks.includes(index)
    ? "保存済み"
    : "局面保存";
  $("savePoint").disabled = !!variation;
  $("practice").disabled = !variation && positionScore?.unit === "end";
  $("balance").firstElementChild.style.width =
    (shown ? 100 / (1 + Math.exp(-value(shown) / 600)) : 50) + "%";
  $("balance").classList.toggle("unknown", !shown);
  plot();
  $("branch").hidden = !variation;
  $("suggestions").hidden = !!variation;
  if (variation) return;
  const rows = (s?.lines || (s?.pv ? [s] : [])).slice(0, 3);
  const lines = $("lines"),
    continuation = $("continuation");
  const key = JSON.stringify([game.id, index, rows, selectedMove, busy]);
  if (lines.dataset.key === key) return;
  lines.dataset.key = key;
  lines.replaceChildren();
  continuation.replaceChildren();
  const selected = Math.max(
    0,
    rows.findIndex((row) => row.pv[0] === selectedMove),
  );
  rows.forEach((row, i) => {
    const p = record.position.clone(),
      moves = [],
      texts = [];
    for (const usi of row.pv.slice(0, 8)) {
      const move = p.createMoveByUSI(usi);
      if (!move || !p.isValidMove(move)) break;
      texts.push(formatMove(p, move, { compatible: true }));
      moves.push(usi);
      p.doMove(move);
    }
    if (!moves.length) return;
    const preview = (n) => {
      variation = { moves, step: 0, row, book: s.book };
      step(n);
    };
    const b = button("", "candidate", () => {
      selectedMove = moves[0];
      renderInfo();
    });
    b.setAttribute("aria-pressed", i === selected);
    b.append(
      node("strong", texts[0]),
      node(
        "span",
        row.unit === "mate" ? (row.score > 0 ? "先詰" : "後詰") : format(row),
        "candidateScore",
      ),
    );
    b.ariaLabel = texts[0] + " 先手の評価値 " + format(row);
    lines.append(b);
    if (i === selected) {
      continuation.append(button("再生", "preview", () => preview(1)));
      texts.slice(1).forEach((text, k) => {
        const cell = button("", "pvMove", () => preview(k + 2));
        cell.append(
          node("span", text.slice(0, 3)),
          node("span", text.slice(3)),
        );
        if (text.length > 6)
          cell.lastChild.style.transform =
            "scaleX(" + 3 / (text.length - 3) + ")";
        continuation.append(cell);
      });
    }
  });
  if (!lines.children.length)
    lines.append(node("span", busy ? "解析中…" : "候補手なし", "noLines"));
}
function step(delta) {
  const next = variation.step + delta;
  if (next < 0 || next > variation.moves.length) return;
  const r = buildRecord(game, index);
  for (const usi of variation.moves.slice(0, next)) {
    const move = r.position.createMoveByUSI(usi);
    if (!move || !r.append(move)) return;
  }
  variation.step = next;
  record = r;
  $("stepPrev").disabled = !next;
  $("stepNext").disabled = next === variation.moves.length;
  $("stepText").textContent = next
    ? "読み筋 " + next + "手目 " + r.current.displayText
    : "読み筋の開始局面";
  render();
}

function renderArchive() {
  const stats = route.get("tab") === "stats";
  $("historyTab").setAttribute("aria-pressed", !stats);
  $("statsTab").setAttribute("aria-pressed", stats);
  $("stats").hidden = !stats;
  for (const el of [$("filters"), $("games"), document.querySelector(".pager")])
    el.hidden = stats;
  $("heading").textContent = "解析";
  if (stats) return renderStats();
  const tab = route.get("tab") === "strategy",
    book = tab ? route.get("book") : null;
  $("all").setAttribute("aria-pressed", !tab);
  $("filter").setAttribute("aria-pressed", tab);
  $("heading").textContent = book ? strategyName(book) : "解析";
  const filter = tab && !book;
  const pageSize = Math.max(
    2,
    Math.min(9, Math.floor(($("archive").clientHeight - 212) / 65)),
  );
  const items = filter
    ? [...new Set(currentGames.map((g) => g.book || "peta"))]
    : currentGames.filter((g) => !book || (g.book || "peta") === book);
  const page = Math.max(
    0,
    Math.min(
      Math.ceil(items.length / pageSize) - 1,
      parseInt(route.get("p")) || 0,
    ),
  );
  const goPage = (p) => navigate("archive", { ...filters(), p });
  $("earlier").hidden = page === 0;
  $("more").hidden = (page + 1) * pageSize >= items.length;
  $("earlier").onclick = () => goPage(page - 1);
  $("more").onclick = () => goPage(page + 1);
  const buttons = items
    .slice(page * pageSize, (page + 1) * pageSize)
    .map((item) => {
      if (filter) {
        const b = button(strategyName(item), "history", () =>
          navigate("archive", { tab: "strategy", book: item }),
        );
        b.append(node("span", "›"));
        return b;
      }
      const g = item;
      const b = button("", "history", () =>
        navigate("review", { ...filters(), id: g.id, ply: g.length }),
      );
      const date = new Date(g.finished).toLocaleDateString("ja-JP", {
        month: "numeric",
        day: "numeric",
      });
      const description = node("span");
      description.append(
        node("strong", about(g)),
        node(
          "small",
          label(g.side) +
            (g.startPly != null
              ? "　途中局面から（" + g.startPly + "手目）"
              : book
                ? ""
                : "　" + strategyName(g.book)),
        ),
      );
      b.append(
        node("span", date),
        description,
        node("span", g.length + "手"),
        node("strong", g.result),
        node("span", "›"),
      );
      return b;
    });
  $("games").replaceChildren(...buttons);
  if (!items.length)
    $("games").append(node("div", "対局履歴はありません", "empty"));
}
$("historyTab").onclick = () => navigate("archive");
$("statsTab").onclick = () => navigate("archive", { tab: "stats" });
function renderStats() {
  const months = [3, 12].includes(+route.get("months"))
    ? +route.get("months")
    : 0;
  const panel = $("stats"),
    periods = node("nav", "", "periods");
  for (const [m, name] of [
    [0, "全期間"],
    [3, "直近3か月"],
    [12, "直近1年"],
  ]) {
    const b = button(name, "", () =>
      navigate("archive", { tab: "stats", months: m }),
    );
    b.setAttribute("aria-pressed", months === m);
    periods.append(b);
  }
  const { games, rating, change, rate, wins, losses, draws } = results(
    currentGames,
    months,
  );
  panel.replaceChildren(periods);
  const hero = node("div", "", "rating");
  const left = node("div"),
    right = node("div");
  left.append(
    node("small", "塾内レート（暫定）"),
    node("strong", games.length ? rating : "—"),
    node(
      "span",
      games.length ? "期間中 " + (change > 0 ? "+" : "") + change : "",
    ),
  );
  right.append(
    node("small", "勝率"),
    node("strong", rate),
    node("span", wins + "勝 " + losses + "敗 " + draws + "分"),
  );
  hero.append(left, right);
  const info = node("details");
  info.append(
    node("summary", "集計方法"),
    node(
      "p",
      "初期1500のElo方式（K=32）。CPUは初段1500、級・段ごとに100差と仮定した塾内の目安です。過去の通常対局を引き継ぎ、期間末の値と期間中の増減を表示します。引き分けはレートでは0.5勝、勝率では除外。途中局面からの対局は集計対象外です。",
    ),
  );
  panel.append(hero, info);
  if (!games.length)
    return panel.append(node("p", "この期間の通常対局はありません", "empty"));
  function breakdown(title, items) {
    const table = node("table");
    table.append(node("caption", title));
    for (const [i, [name, rows]] of [["区分"], ...items].entries()) {
      const tr = node("tr");
      const t = rows && tally(rows);
      for (const text of i
        ? [name, t.wins, t.losses, t.draws, t.rate]
        : ["", "勝", "敗", "分", "勝率"])
        tr.append(node(i ? "td" : "th", text));
      table.append(tr);
    }
    panel.append(table);
  }
  const opponents = rivals.map(([name], i) => [
    name,
    games.filter((g) => g.rival === i),
  ]);
  if (games.some((g) => g.rival == null))
    opponents.push(["旧CPU", games.filter((g) => g.rival == null)]);
  breakdown("対戦相手別", opponents);
  breakdown(
    "手番別",
    ["black", "white"].map((c) => [
      label(c),
      games.filter((g) => g.side === c),
    ]),
  );
  breakdown(
    "強さ別",
    levels
      .map((name, i) => [name, games.filter((g) => g.level === i)])
      .filter(([, g]) => g.length),
  );
}
const taskParams = () => ({
  tab: route.get("tab") === "marks" ? "marks" : "errors",
});
$("errorsTab").onclick = () => navigate("tasks", { tab: "errors" });
$("marksTab").onclick = () => navigate("tasks", { tab: "marks" });
$("taskBack").onclick = () => navigate("tasks", taskParams(), true);
async function showHomework(games, token) {
  const marks = taskParams().tab === "marks";
  $("marksTab").setAttribute("aria-pressed", marks);
  $("errorsTab").setAttribute("aria-pressed", !marks);
  change("homework");
  const list = $("exercises");
  list.replaceChildren(node("div", "読み込み中…", "empty"));
  const seen = new Set(),
    entries = [];
  for (const g of games) {
    const plies = marks ? g.marks : g.problems;
    if (!plies?.length) continue;
    const full = await loadGame(g.id);
    if (generation !== token) return;
    if (!full) continue;
    const wanted = new Set(plies);
    const p = new Position();
    for (let ply = 0; ply <= full.moves.length; ply++) {
      if (wanted.has(ply)) {
        const key = p.getSFEN(1);
        if ((marks || !seen.has(key)) && hasMove(p)) {
          entries.push({ g, id: g.id, ply, color: p.color });
          seen.add(key);
        }
      }
      if (ply < full.moves.length) p.doMove(p.createMoveByUSI(full.moves[ply]));
    }
  }
  taskList = entries;
  const i = entries.findIndex(
    (e) => e.id === route.get("id") && e.ply === +route.get("ply"),
  );
  if (i >= 0) return nextTask(i, true);
  list.replaceChildren(
    ...entries.map(({ g, ply, color }, i) => {
      const b = button("", "history", () => nextTask(i));
      const portrait = node("div", "", "miniPortrait");
      dress(portrait, g.rival, g.level);
      const description = node("span");
      description.append(
        node("strong", about(g)),
        node(
          "small",
          new Date(g.finished).toLocaleDateString("ja-JP") +
            "　" +
            strategyName(g.book),
        ),
      );
      b.append(
        portrait,
        description,
        node("span", ply + "手目　" + label(color)),
        node("span", "›"),
      );
      return b;
    }),
  );
  if (!entries.length)
    list.append(
      node(
        "div",
        marks ? "保存した付箋局面はありません" : "出題できる悪手はありません",
        "empty",
      ),
    );
}
async function nextTask(i, replace = false) {
  analyst?.pause();
  analyst = null;
  const token = ++generation;
  const data = taskList[i % taskList.length];
  const g = await loadGame(data.id);
  if (generation !== token) return;
  history[replace || screen === "tasks" ? "replaceState" : "pushState"](
    null,
    "",
    "#" +
      new URLSearchParams({
        page: "tasks",
        ...taskParams(),
        id: g.id,
        ply: data.ply,
      }),
  );
  game = g;
  index = data.ply;
  record = buildRecord(g, index);
  task = { i: i % taskList.length, side: record.position.color };
  solving = true;
  selection = null;
  options = [];
  change("tasks");
  drawBoard();
  $("taskSide").textContent = label(task.side);
  $("taskTop").querySelector("h2").textContent = "次の一手";
  $("response").textContent =
    (taskParams().tab === "marks" ? "付箋局面" : "悪手局面") +
    "　" +
    index +
    "手目";
  $("solution").textContent = "答えを見る";
  $("another").textContent = taskList.length === 1 ? "もう一度" : "次の問題";
}
function answer(move) {
  if (!solving) return;
  solving = false;
  selection = null;
  options = [];
  const base = record.position.clone();
  const title = (usi) => {
    const m = usi && base.createMoveByUSI(usi);
    return m && base.isValidMove(m)
      ? formatMove(base, m, { compatible: true })
      : "—";
  };
  function reveal(provisional = false) {
    const best = game.scores[index]?.pv?.[0];
    const trial = move?.usi;
    const result = $("response");
    result.replaceChildren();
    for (const [caption, usi] of [
      ["あなた", trial],
      ["実戦", game.moves[index]],
      ["推奨", best],
    ]) {
      if (!usi && caption !== "推奨") continue;
      const item = button("", "comparison", () => {
        record = buildRecord(game, index);
        if (title(usi) !== "—") record.append(base.createMoveByUSI(usi));
        for (const el of result.children)
          el.setAttribute("aria-pressed", el === item);
        drawBoard();
      });
      item.disabled = title(usi) === "—";
      item.setAttribute(
        "aria-pressed",
        caption === (trial ? "あなた" : "推奨"),
      );
      item.append(node("small", caption), node("strong", title(usi)));
      result.append(item);
    }
    if (provisional) result.lastChild.firstChild.textContent = "推奨（暫定）";
    if (trial && best === trial && !provisional)
      result.firstChild.firstChild.textContent = "正解";
    record = buildRecord(game, index);
    const shown = trial || best;
    if (shown && title(shown) !== "—")
      record.append(base.createMoveByUSI(shown));
    drawBoard();
  }
  $("taskTop").querySelector("h2").textContent = "解答";
  $("solution").textContent = "棋譜で確認";
  reveal();
  if (!game.scores[index]?.pv?.length) {
    $("response").textContent = "推奨手を解析中…";
    analyst = new Analyst(
      game,
      (_, done) => {
        if (
          screen !== "tasks" ||
          solving ||
          game !== analyst?.g ||
          (!done && !game.scores[index]?.pv?.length)
        )
          return;
        if (!done) {
          if (!$("response").children.length) reveal(true);
          return;
        }
        analyst.pause();
        reveal();
        archive(game).catch(() => notice("解析結果を保存できませんでした"));
      },
      { ...analysisOptions, focusOnly: true },
    );
    game.budgets[index] = 0;
    analyst.focus(index, true);
  }
}
$("solution").onclick = () =>
  solving ? answer() : navigate("review", { id: game.id, ply: index });
$("another").onclick = () => nextTask(task.i + 1);
$("all").onclick = () => navigate("archive");
$("filter").onclick = () => navigate("archive", { tab: "strategy" });
$("backArchive").onclick = () =>
  route.has("book")
    ? navigate("archive", { tab: "strategy" })
    : navigate("title");
$("toHistory").onclick = () => navigate("archive", filters());
$("level").onchange = () => showRival(rival);
$("rivalPrev").onclick = () => showRival(rival - 1);
$("rivalNext").onclick = () => showRival(rival + 1);
$("start").onclick = start;
$("mark").onclick = mark;
$("suspend").onclick = () => navigate("title");
$("resign").onclick = () => {
  if (!ongoing()) return;
  if (exitWithoutRecord()) {
    if (!confirm("棋譜を保存せずに終了しますか？ この対局は再開できません。"))
      return;
    try {
      discard(game.id);
    } catch {
      return notice("中断データを削除できませんでした");
    }
    game = null; // Prevent leave() from recreating the snapshot.
    return navigate("title", {}, true);
  }
  if (confirm("投了して棋譜を保存しますか？"))
    finish(reverseColor(game.side), "投了");
};
$("prev").onclick = () => seek(index - 1);
$("next").onclick = () => seek(index + 1);
$("return").onclick = () => seek(index);
$("stepPrev").onclick = () => step(-1);
$("stepNext").onclick = () => step(1);
$("pins").onclick = () =>
  seek(game.marks.find((i) => i > index) ?? game.marks[0]);
$("savePoint").onclick = () => {
  if (variation) return;
  if (game.marks.includes(index))
    game.marks = game.marks.filter((p) => p !== index);
  else game.marks.push(index);
  game.marks.sort((a, b) => a - b);
  const b = $("moves").children[index],
    marked = game.marks.includes(index);
  b.classList.toggle("marked", marked);
  b.ariaLabel = b.textContent + (marked ? " 要検討" : "");
  save();
  renderInfo();
};
$("black").onclick = () => orient("black");
$("white").onclick = () => orient("white");
levels.forEach((text, i) => $("level").add(new Option(text, String(i))));
$("level").value = "3";
for (const el of document.querySelectorAll("[data-go]"))
  el.onclick = () =>
    navigate(
      el.dataset.go,
      el.dataset.go === "settings" ? { from: screen } : {},
    );
$("settingsBack").onclick = () =>
  navigate(route.get("from") === "title" ? "title" : "setup");

const sets = {
  hinoki: "ヒノキ",
  kaya: "榧（かや）",
  lacquer: "漆塗り",
  marble: "大理石",
};
// The app is a fixed game surface. Keep one-finger taps and internal scrolling,
// but cancel native pinch gestures even in WebKit versions ignoring viewport limits.
const cancelPinch = (event) => {
  if (event.cancelable) event.preventDefault();
};
for (const type of ["gesturestart", "gesturechange", "gestureend"])
  document.addEventListener(type, cancelPinch, {
    passive: false,
    capture: true,
  });
for (const type of ["touchstart", "touchmove"])
  document.addEventListener(
    type,
    (event) => {
      if (event.touches.length > 1) cancelPinch(event);
    },
    { passive: false, capture: true },
  );
document.addEventListener(
  "wheel",
  (event) => {
    if (event.ctrlKey) cancelPinch(event);
  },
  { passive: false, capture: true },
);
window.addEventListener("hashchange", routePage);
window.addEventListener("resize", () => {
  if (screen === "review" && game) {
    plot();
    centerMove();
  }
  if (screen === "archive") renderArchive();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    save();
    if (screen === "live" && ongoing()) {
      epoch++;
      cpu.stop();
    }
    analyst?.pause();
    remaining?.pause();
  } else if (analyst && (screen !== "live" || ongoing())) {
    if (screen === "live") advance();
    else if (screen === "tasks") analyst.focus(index, true);
    else {
      analyst.focus(index, true);
      render();
    }
  } else remaining?.focus(-1, false);
});
window.addEventListener("online", () => {
  clearTimeout(wheelTimer);
  $("outcome").close();
  flipped = false;
  dragId = null;
  bookMarker = null;
  if (!game) return;
  if (screen === "live") renderLive();
  else if (screen === "review") renderInfo();
});
window.addEventListener("pagehide", () => {
  save();
  if (screen === "live" && ongoing()) {
    epoch++;
    cpu.stop();
    analyst?.pause();
  }
});
window.addEventListener("pageshow", (event) => {
  if (
    event.persisted &&
    !document.hidden &&
    screen === "live" &&
    ongoing() &&
    analyst?.paused
  )
    advance();
});
$("exportGames").onclick = async () => {
  try {
    const data = await backup();
    if (!data.games.length) return notice("書き出せる棋譜がありません");
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data)], {
        type: "application/json",
      }),
    );
    const link = node("a");
    link.href = url;
    link.download = "shogi-jyuku-" + Date.now() + ".json";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch {
    notice("棋譜を書き出せませんでした");
  }
};

function validateGame(g) {
  const move = (s) =>
    typeof s === "string" &&
    /^(?:[1-9][a-i][1-9][a-i]\+?|[PLNSGBR]\*[1-9][a-i])$/.test(s);
  const ply = (n) => Number.isInteger(n) && n >= 0 && n <= g.moves.length;
  const line = (l) =>
    Number.isInteger(l.score) &&
    Math.abs(l.score) <= 2147483647 &&
    ["cp", "mate"].includes(l.unit) &&
    Number.isInteger(l.depth) &&
    l.depth >= 0 &&
    l.depth < 2048 &&
    Array.isArray(l.pv) &&
    l.pv.every(move);
  if (
    typeof g.id !== "string" ||
    !/^[\w-]{1,128}$/.test(g.id) ||
    !["勝ち", "負け", "引き分け"].includes(g.result) ||
    !["black", "white"].includes(g.side) ||
    !Number.isSafeInteger(g.finished) ||
    !Number.isInteger(g.level) ||
    !levels[g.level] ||
    (g.rival != null && (!Number.isInteger(g.rival) || !rivals[g.rival])) ||
    (g.book != null && typeof g.book !== "string") ||
    typeof g.reason !== "string" ||
    !Array.isArray(g.moves) ||
    !g.moves.every(move) ||
    !Array.isArray(g.marks) ||
    !g.marks.every(ply) ||
    (g.budgets != null &&
      (!Array.isArray(g.budgets) ||
        !g.budgets.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)))
  )
    throw Error();
  for (const [p, s] of Object.entries(g.scores)) {
    if (!ply(+p) || String(+p) !== p) throw Error();
    if (s.unit === "end" && Math.abs(s.score) === 1) continue;
    if (
      !line(s) ||
      (s.preview && !line(s.preview)) ||
      (s.lines &&
        (!Array.isArray(s.lines) || s.lines.length > 3 || !s.lines.every(line)))
    )
      throw Error();
  }
  if (g.startPly != null && !ply(g.startPly)) throw Error();
  if (g.inherited != null) {
    if (typeof g.inherited !== "object" || Array.isArray(g.inherited))
      throw Error();
    for (const [p, v] of Object.entries(g.inherited)) {
      if (
        !ply(+p) ||
        +p < 1 ||
        String(+p) !== p ||
        !v ||
        !Number.isInteger(v.score) ||
        Math.abs(v.score) > 2147483647 ||
        !["cp", "mate"].includes(v.unit) ||
        (v.unit === "mate" && !v.score) ||
        !Number.isInteger(v.depth) ||
        v.depth < 0 ||
        v.depth >= 2048 ||
        typeof v.book !== "boolean" ||
        typeof v.stable !== "boolean" ||
        (v.book && !validBookValue(v))
      )
        throw Error();
    }
  }
  buildRecord(g);
}

$("importGames").onclick = () => $("gameFile").click();
$("gameFile").onchange = async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = "";
  let data;
  try {
    data = JSON.parse(await file.text());
    if (data.format !== "shogi-jyuku-1" || !Array.isArray(data.games))
      throw Error();
    data.games.forEach(validateGame);
  } catch {
    return notice("将棋塾の棋譜ファイルを確認してください");
  }
  try {
    const count = await mergeGames(data.games);
    notice(count ? count + "局を追加しました" : "追加する棋譜はありません");
  } catch {
    notice("棋譜を保存できませんでした");
  }
};

async function init() {
  const saved = restore();
  if (saved?.result) await archive(saved, true);
  if (saved && !saved.result && !location.hash) navigate("live", {}, true);
  else routePage();
}
init().catch(() => {
  change("title");
  notice("履歴を確認できませんでした");
});
$("download").disabled = true;
if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("./sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then(async () => {
      // ready can resolve before clients.claim(). Never reload during play.
      const isolate = () => {
        if (
          screen !== "title" ||
          globalThis.crossOriginIsolated ||
          !navigator.serviceWorker.controller
        )
          return;
        try {
          if (sessionStorage.getItem("jyuku:isolation")) return;
          sessionStorage.setItem("jyuku:isolation", "1");
          location.reload();
        } catch {
          /* Storage disabled: single-thread mode still works. */
        }
      };
      if (!navigator.serviceWorker.controller)
        navigator.serviceWorker.addEventListener(
          "controllerchange",
          () => setTimeout(isolate, 300),
          { once: true },
        );
      else if (!globalThis.crossOriginIsolated) setTimeout(isolate, 300);
      $("offline").textContent =
        "本体とAIはオフライン利用可能。定跡は使用時に取得します。";
      $("download").disabled = false;
      if ((await (await caches.open(bookCache)).keys()).length === partitions)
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
