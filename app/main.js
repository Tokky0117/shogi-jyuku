import { installTest } from "./cpu-test.js";
import { styleFor } from "./style-choice.js";
import { setupFeedback, playerName, sound, silence } from "./feedback.js";
import { duel, skipCut, moveEffect, resultCut } from "./cutin.js";
let openingId;
import { advice } from "./mentor.js";
function pressed(el, on) {
  el.setAttribute("aria-pressed", String(!!on));
}
function selectOne(buttons, selected) {
  for (const b of buttons) pressed(b, b === selected);
}
function toggleMark(g, ply) {
  const has = g.marks.includes(ply);
  g.marks = has
    ? g.marks.filter((p) => p !== ply)
    : [...g.marks, ply].sort((a, b) => a - b);
  return !has;
}
import { logEvent, flushDiagnostics, diagnosticText } from "./diagnostics.js";
import { materials, results, tally } from "./results.js";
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
import { Search, threadCount, levels, opponent, choose } from "./search.js";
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
  isBad,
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
  side = "random",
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
  currentGames = [],
  setupGames = [],
  reviewRecord,
  scoreRevision = 0,
  graphKey,
  cpuBookController,
  bookTimer,
  saveFailures = 0,
  saveBlocked = false,
  cpuStatus = "",
  outcomeSaved = false,
  outcomePending = false;
const normalCpuMs = 9800,
  hardCpuMs = 20000;
logEvent("startup", {
  version: "0.12.0",
  isolated: globalThis.crossOriginIsolated,
  navigation: performance.getEntriesByType("navigation")[0]?.type,
});
flushDiagnostics();
window.addEventListener("error", (e) =>
  logEvent("error", { message: e.message }),
);
window.addEventListener("unhandledrejection", (e) =>
  logEvent("rejection", { message: String(e.reason) }),
);

const ongoing = () => game && !game.result;
const human = () =>
  game &&
  (screen === "tasks" || record.position.color === game.side) &&
  ((screen === "live" && ongoing() && !saveBlocked && !cpuStatus) ||
    (screen === "tasks" && solving));
const person = (g) => rivals[g.rival]?.[0] || "CPU";
const about = (g) => person(g) + " " + levels[g.level];
function notice(text = "") {
  clearTimeout(noticeTimer);
  $("notice").textContent = text;
  $("notice").hidden = !text;
  if (text) noticeTimer = setTimeout(() => notice(), 4000);
}
// Shared modal controls; failed actions keep the current dialog and allow retry.
function closeModal(id) {
  if ($(id).open) $(id).close();
}
function showModal(id, cancel) {
  const dialog = $(id);
  dialog.oncancel = (e) => {
    e.preventDefault();
    if (cancel) cancel();
  };
  if (!dialog.open) dialog.showModal();
}
async function modalAction(id, errorId, action) {
  const dialog = $(id),
    buttons = [...dialog.querySelectorAll("button")];
  if (buttons.some((b) => b.disabled)) return;
  const error = $(errorId);
  buttons.forEach((b) => (b.disabled = true));
  error.hidden = true;
  try {
    await action();
  } catch (e) {
    error.textContent =
      e?.name === "QuotaExceededError"
        ? "保存容量が不足しています。空き容量を確認して再試行してください。"
        : e?.message || "処理に失敗しました。再試行してください。";
    error.hidden = false;
  } finally {
    buttons.forEach((b) => (b.disabled = false));
  }
}
function confirmation(
  title,
  action,
  { message = "", yes = "はい", no = "いいえ", cancel, required = false } = {},
) {
  $("confirmTitle").textContent = title;
  $("confirmMessage").textContent = message;
  $("confirmMessage").hidden = !message;
  $("confirmError").hidden = true;
  $("confirmYes").textContent = yes;
  $("confirmNo").textContent = no;
  $("confirmNo").hidden = required;
  const reject = () => {
    if ($("confirmNo").disabled || required) return;
    closeModal("confirmDialog");
    cancel?.();
  };
  $("confirmNo").onclick = reject;
  $("confirmYes").onclick = () =>
    modalAction("confirmDialog", "confirmError", async () => {
      await action();
      closeModal("confirmDialog");
    });
  showModal("confirmDialog", reject);
}
async function persistArchive(g) {
  await archive(g);
}
function pauseForSave() {
  saveBlocked = true;
  epoch++;
  cpuBookController?.abort();
  cpu.dispose();
  analyst?.pause();
  cpuStatus = "一時停止中";
  drawBoard();
  renderLive();
  confirmation(
    "一時保存できません",
    async () => {
      snapshot(game);
      saveFailures = 0;
      saveBlocked = false;
      cpuStatus = "";
      closeModal("confirmDialog");
      if (!document.hidden) advance();
    },
    {
      message:
        "未保存の棋譜を保持しています。空き容量を確認し、画面を閉じずに再試行してください。",
      yes: "再試行",
      required: true,
    },
  );
}
function save() {
  clearTimeout(saveTimer);
  saveTimer = null;
  if (!game || !["review", "live"].includes(screen)) return true;
  if (game.result && screen === "live") return true;
  if (game.result)
    return persistArchive(game).catch(() => {
      if (screen === "review") notice("棋譜を保存できませんでした");
    });
  if (saveBlocked) return false;
  try {
    snapshot(game);
    saveFailures = 0;
    return true;
  } catch (e) {
    logEvent("snapshot-error", { name: e.name });
    if (++saveFailures >= 2 || e.name === "QuotaExceededError") {
      pauseForSave();
      return false;
    }
    return true;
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
  book: (ply, g, signal) =>
    lookup(buildRecord(g, ply).position, "peta", signal),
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
let remaining, bookMarker, standby;
function takeStandby() {
  const runners = standby;
  standby = null;
  return runners;
}
function leave(nextPage) {
  silence();
  if (nextPage !== "review" && nextPage !== "live")
    takeStandby()?.forEach(r => r.dispose());
  skipCut();
  document.querySelectorAll(".impact").forEach((e) => e.remove());
  clearTimeout(wheelTimer);
  clearTimeout(bookTimer);
  bookMarker?.controller?.abort();
  cpuBookController?.abort();
  closeModal("outcome");
  closeModal("confirmDialog");
  flipped = false;
  dragId = null;
  bookMarker = null;
  if (screen === "review" || (screen === "live" && ongoing())) save();
  if (nextPage === "review" || nextPage === "live" || nextPage === "tasks") {
    remaining?.pause();
    remaining = null;
  } else if (screen === "review" && analyst && game?.result) {
    // Finish marked positions and mistakes while browsing the index.
    const g = game;
    remaining = analyst;
    remaining.pause(false);
    remaining.update = (_, done) => {
      if (done)
        archive(g).catch(() => notice("解析結果を保存できませんでした"));
    };
    remaining.focus(-1, false);
    analyst = null;
  }
  analyst?.pause();
  analyst = null;
  cpu.dispose();
  epoch++;
  clearTimeout(flashTimer);
  clearTimeout(idleTimer);
  actor?.destroy();
  actor = null;
  $("table").inert = false;
  $("stage").className = "";
  delete $("stage").dataset.verdict;
  closeModal("promote");
  notice();
  reviewRecord = null;
  graphKey = null;
  saveFailures = 0;
  saveBlocked = false;
  cpuStatus = "";
  outcomeSaved = false;
  outcomePending = false;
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
  if (
    screen === "live" &&
    game &&
    (saveBlocked || (game.result && (!outcomeSaved || outcomePending)))
  ) {
    history.replaceState(null, "", "#" + route);
    return;
  }
  if (screen === "live" && ongoing()) {
    try {
      snapshot(game);
    } catch {
      history.replaceState(null, "", "#" + route);
      pauseForSave();
      return;
    }
  }
  route = new URLSearchParams(location.hash.slice(1));
  const name = route.get("page");
  leave(name);
  try {
    if (name === "settings") return change("settings");
    if (name === "setup") return setup(token);
    if (name === "live") {
      const data = restore();
      if (data && !data.result) return await resume(data);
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
async function setup(token) {
  change("setup");
  const existing = restore(),
    saved = existing && !existing.result;
  $("setupAdvice").textContent = saved
    ? "中断した対局を再開しよう。"
    : "身の程にあった相手を選びなさい。";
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
  centerLevel(+$("level").value);
  try {
    const games = await list();
    if (token !== generation) return;
    setupGames = games;
    showRival(rival);
  } catch {
    if (token === generation) notice("戦績を読み込めませんでした");
  }
}
function showRival(id) {
  rival = (id + 8) % 8;
  const [name, type] = rivals[rival];
  const rank = +$("level").value;
  $("rivalName").textContent = name;
  $("style").textContent = type;
  $("rivalRate").textContent =
    "勝率 " +
    tally(
      setupGames.filter(
        (g) => g.startPly == null && g.level === rank && g.rival === rival,
      ),
    ).rate;
  const roster = $("roster");
  if (roster.dataset.rank !== String(rank)) {
    roster.dataset.rank = rank;
    roster.replaceChildren(
      ...rivalsForLevel(rank).map(([name], i) => {
        const b = button("", "rivalIcon", () => showRival(i));
        b.ariaLabel = name;
        dress(b, i, rank);
        return b;
      }),
    );
  }
  selectOne(roster.children, roster.children[rival]);
}
// The current nine ranks share eight character IDs; the roster can be mapped per rank.
const rivalsForLevel = (rank) => rivals;
function orient(color) {
  side = color;
  selectOne(document.querySelectorAll(".switch button"), $(side));
}
function chooseLevel(rank) {
  $("level").value = String(rank);
  selectOne($("levelWheel").children, $("levelWheel").children[rank]);
  showRival(rival);
}
function centerLevel(rank) {
  const wheel = $("levelWheel"),
    b = wheel.children[rank];
  if (!b) return;
  wheel.style.setProperty(
    "--level-gutter",
    Math.max(0, (wheel.clientWidth - b.offsetWidth) / 2) + "px",
  );
  wheel.scrollLeft +=
    b.getBoundingClientRect().left +
    b.offsetWidth / 2 -
    wheel.getBoundingClientRect().left -
    wheel.clientWidth / 2;
  chooseLevel(rank);
  scaleWheel();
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
      openingId = crypto.randomUUID();
      snapshot({
        id: openingId,
        cpuStyle: styleFor(rival),
        side:
          side === "random" ? (Math.random() < 0.5 ? "black" : "white") : side,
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
      confirmation("対局を開始できません", () => {}, {
        message: "一時保存に失敗しました。空き容量を確認してください。",
        yes: "閉じる",
        required: true,
      });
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
async function resume(data) {
  const intro = openingId === data.id;
  openingId = null;
  game = data;
  record = buildRecord(game);
  index = flashed = game.moves.length;
  logEvent("resume-live", { ply: index, side: game.side, level: game.level });
  change("live");
  const moving = game.effects && !reduceMotion();
  dress($("backdrop"), game.rival, game.level);
  if (moving) actor = animate($("backdrop"), game.rival, game.level);
  $("stage").classList.toggle("moving", moving && !actor);
  $("table").dataset.rival = game.rival;
  $("name").textContent = person(game);
  if (moving && !actor) blink();

  analyst = new LiveAnalyst(game, update, { ...analysisOptions, runners: takeStandby() });
  if (!document.hidden) {
    cpu.warm();
    for (const runner of analyst.runners) runner.warm();
  }
  if (intro && moving && !document.hidden) {
    render();
    await duel(data);
    if (game !== data || screen !== "live") return;
  }
  if (!data.cpuStyle) {
    data.cpuStyle = styleFor(data.rival);
    if (save() === false) return;
  }
  if (!document.hidden) advance();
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
      closeModal("promote");
      play(choices[0]);
    };
    $("promoted").onclick = () => {
      closeModal("promote");
      play(choices[1]);
    };
    showModal("promote", () => closeModal("promote"));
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
      (color === game.side ? playerName() : person(game));
    $(id).ariaLabel =
      label(color) + " " + (color === game.side ? playerName() : person(game));
  }
  const flip = bottom === "white";
  const cells = flip ? [...Square.all].reverse() : Square.all;
  const last = record.current.move?.to;
  const grid = $("board");
  if (grid.dataset.orientation !== bottom || grid.children.length !== 81) {
    grid.dataset.orientation = bottom;
    $("files").replaceChildren(
      ...[...(flip ? "123456789" : "987654321")].map((c) => node("small", c)),
    );
    $("ranks").replaceChildren(
      ...(flip ? [...ranks].reverse() : [...ranks]).map((c) =>
        node("small", c),
      ),
    );
    grid.replaceChildren(
      ...cells.map((sq, i) => {
        const el = button("", "cell", () => clickSquare(sq));
        el.dataset.square = sq.usi;
        if ([20, 23, 47, 50].includes(i)) el.classList.add("star");
        return el;
      }),
    );
  }
  cells.forEach((sq, i) => {
    const piece = p.board.at(sq),
      el = grid.children[i];
    const key = piece ? piece.color + piece.type : "-";
    if (el.dataset.piece !== key) {
      el.dataset.piece = key;
      const name = piece ? glyph(piece.type) : "";
      el.setAttribute(
        "aria-label",
        sq.file +
          ranks[sq.rank - 1] +
          (piece ? " " + label(piece.color) + " " + name : ""),
      );
      el.replaceChildren(
        ...(piece ? [stone(name, piece.color !== bottom)] : []),
      );
    }
    const target = options.some((m) => m.to.equals(sq));
    el.classList.toggle("last", !!last?.equals(sq));
    el.classList.toggle("selected", selection?.usi === sq.usi);
    el.classList.toggle("target", target);
    el.classList.toggle("capture", target && !!piece);
  });
  for (const [id, c] of [
    ["upper", reverseColor(bottom)],
    ["lower", bottom],
  ]) {
    const area = $(id);
    area.classList.toggle("active", p.color === c && screen === "live");
    const key = [
      c,
      bottom,
      human(),
      selection,
      ...handPieceTypes.map((t) => p.hand(c).count(t)),
    ].join("|");
    if (area.dataset.key === key) continue;
    area.dataset.key = key;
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
  logEvent("live-position", { ply: index });
  if (save() !== false) {
    advance(since);
    if (!document.hidden) sound(move.capturedPieceType ? "capture" : "move");
    if (game.effects && !reduceMotion() && !document.hidden) moveEffect(move);
  }
}
function advance(since = performance.now()) {
  if (saveBlocked) return;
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
  const token = ++epoch,
    p = record.position,
    evaluator = analyst,
    level = game.level;
  const valid = () =>
    epoch === token && screen === "live" && ongoing() && !saveBlocked;
  const acceptMove = (usi) => {
    if (usi === "resign" || usi === "win") return true;
    const move = usi && p.createMoveByUSI(usi);
    return !!move && p.isValidMove(move);
  };
  const ply = index, elapsed = () => Math.round(performance.now() - since);
  logEvent("cpu-start", { ply, level, style: game.cpuStyle });
  let evalMs;
  const evaluation = evaluator.cpuTurn(index, since + 9700).catch(() => {
    if (valid()) evaluator.pause();
  }).then(() => { evalMs = elapsed(); });
  let base;
  if (game.book !== "none") {
    let timer;
    const controller = (cpuBookController = new AbortController());
    try {
      timer = setTimeout(
        () => controller.abort(),
        Math.max(0, Math.min(1500, since + normalCpuMs - performance.now())),
      );
      const moves = await lookup(p, "peta", controller.signal);
      const row = moves[0];
      if (row) base = { move: row.pv[0], score: row.score };
    } catch {
      /* Normal fallback; do not interrupt the player. */
    } finally {
      clearTimeout(timer);
    }
  }
  const lookupMs = elapsed();
  const decide = (start) =>
    new Promise((resolve) => {
      const settings = {
        ...opponent(level, game.cpuStyle),
        acceptMove,
        hardLimit: Math.max(1, hardCpuMs - (performance.now() - start)),
      };
      if (base) {
        settings.book = { sfen: p.getSFEN(index + 1), base };
        settings.count = 1;
      }
      cpu.run(
        positionCommand(index),
        settings,
        (rows, best, stats) => {
          if (!valid()) return resolve(undefined);
          const selected = base
            ? best
            : choose(rows, best, level, game.cpuStyle, p);
          const played = acceptMove(selected) ? selected : acceptMove(best) ? best : undefined;
          logEvent("cpu-result", { ply, ...stats, bookMove: base?.move || null,
            lookupMs, cpuMs: elapsed(), selected: played, candidates: rows.length });
          resolve(played);
        },
        null,
        () => resolve(undefined),
        Math.max(1, normalCpuMs - (performance.now() - start)),
      );
    });
  let usi;
  for (let attempt = 0; attempt < 2 && valid(); attempt++) {
    if (attempt) {
      cpu.dispose();
      cpuStatus = "CPU再起動中";
      renderLive();
      logEvent("cpu-retry", { ply: index });
    }
    try {
      usi = await decide(attempt ? performance.now() : since);
    } catch {
      usi = undefined;
    }
    if (usi) break;
  }
  const cpuMs = elapsed();
  await evaluation;
  if (!valid()) return;
  const delay = 520 - (performance.now() - since);
  if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
  if (!valid()) return;
  cpuStatus = "";
  logEvent("cpu-response", { ply, cpuMs, evalMs, waitMs: Math.max(0, evalMs - cpuMs),
    totalMs: elapsed(), move: usi });
  if (usi === "resign") return finish(game.side, "CPU投了");
  if (usi === "win") return finish(p.color, "入玉宣言勝ち");
  const move = usi && p.createMoveByUSI(usi);
  if (move && p.isValidMove(move)) return play(move);
  cpuStatus = "CPU停止中";
  renderLive();
  confirmation(
    "CPUの思考に失敗しました",
    () => {
      closeModal("confirmDialog");
      cpuStatus = "";
      cpuTurn(performance.now());
    },
    {
      message: "棋譜は保持しています。同じ局面から再試行できます。",
      yes: "再試行",
      no: "中断",
      cancel: () => navigate("title"),
    },
  );
}

async function finish(winner, reason) {
  if (!ongoing()) return;
  const token = ++epoch,
    g = game;
  const revealAt = performance.now() + (reason === "詰み" ? 500 : 0);
  cpu.dispose();
  analyst.pause(false);
  standby = analyst.runners;
  analyst.runners = [new Search(), new Search()];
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
  $("table").inert = true;
  drawBoard();
  outcomePending = true;
  try {
    await persistArchive(g);
    outcomeSaved = true;
  } catch {
    outcomeSaved = false;
  } finally {
    outcomePending = false;
  }
  if (token !== epoch) return;
  if (outcomeSaved && !document.hidden && standby) {
    standby[0].warm(threadCount(navigator.hardwareConcurrency || 1, true));
    standby[1].warm();
  }
  if (revealAt > performance.now())
    await new Promise(resolve => setTimeout(resolve, revealAt - performance.now()));
  if (token !== epoch) return;
  $("table").inert = false;
  const cut = outcomeSaved && g.effects && !reduceMotion() && !document.hidden;
  if (actor && winner && cut) {
    clearTimeout(flashTimer);
    $("table").inert = true;
    drawBoard();
    $("last").textContent = reason;
    delete $("stage").dataset.verdict;
    try {
      actor
        .outcome(winner !== g.side)
        ?.catch((e) => logEvent("pose-error", { message: String(e) }));
    } catch (e) {
      logEvent("outcome-animation-error", { message: String(e) });
    }
  }
  if (token !== epoch) return;
  drawBoard();
  if (cut) {
    await resultCut(g, actor && winner ? 850 : 0);
    if (token !== epoch) return;
    actor?.destroy();
    actor = null;
    dress($("backdrop"), g.rival, g.level);
  }
  $("outcomeTitle").textContent = g.result;
  $("outcomeSummary").textContent =
    about(g) +
    "　" +
    index +
    "手 " +
    reason +
    (g.startPly != null ? "（途中局面から）" : "");
  $("outcomeError").textContent =
    "棋譜を保存できませんでした。ボタンを押すと再試行します。";
  $("outcomeError").hidden = outcomeSaved;
  showModal("outcome");
}
function outcomeAction(action) {
  return () =>
    modalAction("outcome", "outcomeError", async () => {
      if (!outcomeSaved) {
        try {
          await persistArchive(game);
          outcomeSaved = true;
        } catch (e) {
          throw new Error(
            "棋譜を保存できませんでした。空き容量を確認して再試行してください。",
            { cause: e },
          );
        }
      }
      action();
    });
}
$("analyze").onclick = outcomeAction(() =>
  navigate("review", { id: game.id, ply: index }, true),
);
$("toTitle").onclick = outcomeAction(() => navigate("title", {}, true));
$("rematch").onclick = outcomeAction(() => launch(game.startPly));
$("practice").onclick = () => launch(index);
function launch(startPly) {
  try {
    if (
      restore() &&
      !($("outcome").open && outcomeSaved && restore()?.id === game.id)
    )
      return notice("中断中の対局を終了してから開始してください");
    const moves = game.moves.slice(0, startPly ?? 0);
    if (variation) moves.push(...variation.moves.slice(0, variation.step));
    const next = {
      id: crypto.randomUUID(),
      side: game.side,
      level: game.level,
      rival: game.rival ?? 0,
      effects: $("effects").checked,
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
    next.cpuStyle = styleFor(next.rival);
    snapshot(next);
    openingId = next.id;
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
  toggleMark(game, index);
  if (save() !== false) analyst.schedule();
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
  scoreRevision++;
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
  if (saveBlocked || cpuStatus) return;
  const mine =
    index % 2 === (game.side === "black" ? 1 : 0) ? index : index - 1;
  const verdict = grade(game, mine);
  if (!game.effects || mine <= flashed || !verdict || verdict === "通常手") return;
  flashed = mine;
  const mood =
    isBad(verdict) ? "smile" : "";
  const stage = $("stage");
  stage.classList.remove("smile", "surprise");
  if (mood) {
    stage.classList.add(mood);
    actor?.react(false);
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
    clearTimeout(bookTimer);
    bookMarker?.controller?.abort();
    const state = (bookMarker = {
      sfen,
      hit: known,
      controller: new AbortController(),
    });
    if (!known)
      bookTimer = setTimeout(
        () => {
          hasBookPosition(sfen, state.controller.signal)
            .then((hit) => {
              if (bookMarker !== state || !hit) return;
              state.hit = true;
              if (screen === "live") renderLive();
              else if (screen === "review") renderInfo();
            })
            .catch(() => {}); // No marker for an unconfirmed position.
        },
        screen === "review" ? 180 : 0,
      );
  }
  if (known) bookMarker.hit = true;
  return bookMarker.hit ? "★ " : "";
}
const exitWithoutRecord = () =>
  game.startPly == null && game.moves.length <= 20;
function renderLive() {
  $("resign").textContent = exitWithoutRecord() ? "終了" : "投了";
  if (cpuStatus || !$("stage").dataset.verdict)
    $("last").textContent =
      cpuStatus || (record.position.checked ? "王手" : "");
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
  pressed($("mark"), flag);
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
  pressed($("flipBoard"), false);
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
  reviewRecord = buildRecord(game);
  analyst = new Analyst(game, update, { ...analysisOptions, runners: takeStandby() });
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
  if (screen !== "review" || !game) return;
  const moves = $("moves");
  const h = moves.firstElementChild.getBoundingClientRect().height;
  const ply = Math.min(
    game.moves.length,
    Math.max(0, Math.round(moves.scrollTop / h)),
  );
  moves.querySelector(".chosen")?.classList.remove("chosen");
  moves.children[ply].classList.add("chosen");
  if (ply !== index) seek(ply, false);
}
$("moves").onscroll = scheduleWheel;
$("flipBoard").onclick = () => {
  flipped = !flipped;
  pressed($("flipBoard"), flipped);
  drawBoard();
};
function seek(ply, center = true) {
  if (screen !== "review" || !game || ply < 0 || ply > game.moves.length)
    return;
  clearTimeout(wheelTimer);
  selectedMove = null;
  if (saveTimer) save();
  variation = null;
  index = ply;
  reviewRecord.goto(ply);
  record = reviewRecord;
  logEvent("review-position", { ply });
  // Update the actual board immediately; debounce only engine focus.
  if (dragId == null) {
    route.set("ply", ply);
    history.replaceState(null, "", "#" + route);
    wheelTimer = setTimeout(() => {
      if (screen === "review" && index === ply && !document.hidden) {
        analyst.focus(ply, true);
        renderInfo();
      }
    }, 200);
  }
  $("prev").disabled = !ply;
  $("next").disabled = ply === game.moves.length;
  $("moves").querySelector("[aria-current]")?.removeAttribute("aria-current");
  $("moves").children[index].setAttribute("aria-current", "step");
  render();
  if (center) centerMove();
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
  const cursor = $("graphCursor");
  cursor.style.left =
    graphLeft + ((w - graphLeft - graphRight) * index) / (n || 1) + "px";
  c.setAttribute("aria-valuenow", index);
  const key = [game.id, scoreRevision, w, h, scale].join("|");
  if (graphKey === key) return;
  graphKey = key;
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
    line(x(0), y(v), w, y(v), v ? "#564030" : "#a88055");
    ctx.fillStyle = "#e7cda3";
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
      line(x(i - 1), y(scores[i - 1]), x(i), y(scores[i]), "#ffcf70", 1.6);
    ctx.fillStyle = "#ffcf70";
    ctx.fillRect(x(i) - 1.3, y(scores[i]) - 1.3, 2.6, 2.6);
    if (isBad(grade(game, i))) bad.push(i);
  }
  for (const i of bad) {
    ctx.beginPath();
    ctx.arc(x(i), y(scores[i]), 3.6, 0, 2 * Math.PI);
    ctx.fillStyle = "#dd482d";
    ctx.fill();
    ctx.strokeStyle = "#fff7e6";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  if (bad.length && h > 100) {
    ctx.fillStyle = "#ffa791";
    ctx.textBaseline = "top";
    ctx.fillText("● 悪手・大悪手", w - 6, 3);
  }
  c.ariaLabel =
    "先手の評価値グラフ。悪手・大悪手 " +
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
  clearTimeout(wheelTimer);
  analyst.paused = true;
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
  $("reviewAdvice").textContent = variation
    ? "読み筋を一手ずつ確かめよう。"
    : advice(game, index, busy);
  const verdict = grade(game, index);
  $("comment").textContent = verdict === "通常手" ? "" : verdict;
  $("pins").hidden = !game.marks.length;
  $("pins").textContent = "付箋へ";
  pressed($("savePoint"), game.marks.includes(index));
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
  $("scoreTitle").classList.toggle("variant", !!variation);
  $("pins").hidden = !!variation || !game.marks.length;
  $("suggestions").hidden = false;
  const rows = variation?.rows || (s?.lines || (s?.pv ? [s] : [])).slice(0, 3);
  const lines = $("lines"),
    continuation = $("continuation");
  const key = JSON.stringify([
    game.id,
    index,
    rows,
    selectedMove,
    busy,
    variation?.step,
  ]);
  if (lines.dataset.key === key) return;
  lines.dataset.key = key;
  lines.replaceChildren();
  const scroll = variation ? continuation.scrollLeft : 0;
  continuation.replaceChildren();
  const selected = Math.max(
    0,
    rows.findIndex((row) => row.pv[0] === selectedMove),
  );
  rows.forEach((row, i) => {
    const p = reviewRecord.position.clone(),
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
      variation = { moves, step: 0, row, rows, book: s?.book };
      selectedMove = moves[0];
      step(n);
    };
    const b = button("", "candidate", () => {
      if (variation) {
        variation = null;
        record = reviewRecord;
        drawBoard();
      }
      selectedMove = moves[0];
      renderInfo();
    });
    pressed(b, i === selected);
    b.append(
      node("strong", texts[0], texts[0].length > 7 ? "longMove" : ""),
      node(
        "span",
        row.unit === "mate" ? (row.score > 0 ? "先詰" : "後詰") : format(row),
        "candidateScore",
      ),
    );
    b.ariaLabel = texts[0] + " 先手の評価値 " + format(row);
    lines.append(b);
    if (i === selected) {
      texts.forEach((text, k) => {
        const cell = button("", "pvMove" + (k === 0 ? " preview" : ""), () =>
          preview(k + 1),
        );
        cell.ariaLabel = k + 1 + "手目 " + text;
        cell.setAttribute(
          "aria-pressed",
          !!variation && variation.step === k + 1,
        );
        cell.textContent = text;
        continuation.append(cell);
      });
    }
  });
  continuation.scrollLeft = scroll;
  const active = continuation.querySelector('[aria-pressed="true"]');
  if (active) {
    const a = active.getBoundingClientRect(),
      c = continuation.getBoundingClientRect();
    if (a.right > c.right || a.left < c.left)
      continuation.scrollLeft += a.left - c.left;
  }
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
  $("stepText").textContent = next
    ? "読み筋 " + next + "手目 " + r.current.displayText
    : "読み筋の開始局面";
  render();
}

function renderArchive() {
  const stats = route.get("tab") === "stats";
  selectOne(
    [$("historyTab"), $("statsTab")],
    stats ? $("statsTab") : $("historyTab"),
  );
  $("stats").hidden = !stats;
  for (const el of [$("filters"), $("games"), document.querySelector(".pager")])
    el.hidden = stats;
  $("heading").textContent = "解析";
  $("archiveAdvice").textContent = stats
    ? "相手ごとの成績を見てみよう。"
    : "指南してほしい対局はどれかな？";
  if (stats) return renderStats();
  const tab = route.get("tab") === "strategy",
    book = tab ? route.get("book") : null;
  selectOne([$("all"), $("filter")], tab ? $("filter") : $("all"));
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
      const face = node("div", "", "miniPortrait");
      dress(face, g.rival, g.level);
      b.append(
        face,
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
    periods.append(b);
    if (months === m) b.dataset.current = "yes";
  }
  const { games, rating, change, rate, wins, losses, draws, trend } = results(
    currentGames,
    months,
  );
  selectOne(periods.children, periods.querySelector("[data-current]"));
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
  const chart = node("canvas", "", "ratingChart");
  chart.width = 720;
  chart.height = 180;
  chart.setAttribute("role", "img");
  chart.ariaLabel = "レート推移 " + trend[0] + "から" + rating;
  const ctx = chart.getContext("2d"),
    lo = Math.floor(Math.min(...trend) / 20) * 20 - 10,
    hi = Math.ceil(Math.max(...trend) / 20) * 20 + 10;
  ctx.font = "20px system-ui";
  ctx.fillStyle = "#f5e1b6";
  ctx.textBaseline = "middle";
  for (let i = 0; i <= 2; i++) {
    const y = 14 + i * 76;
    ctx.fillText(Math.round(hi - ((hi - lo) * i) / 2), 0, y);
    ctx.fillRect(64, y, 650, 1);
  }
  ctx.strokeStyle = "#ffd06c";
  ctx.lineWidth = 4;
  ctx.beginPath();
  trend.forEach((v, i) =>
    ctx.lineTo(
      68 + (640 * i) / (trend.length - 1),
      14 + (152 * (hi - v)) / (hi - lo),
    ),
  );
  ctx.stroke();
  const groups = node("nav", "", "periods");
  panel.append(chart, groups);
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
    table.hidden = groups.children.length > 0;
    const pick = button(title, "", () => {
      selectOne(groups.children, pick);
      for (const t of panel.querySelectorAll("table")) t.hidden = t !== table;
      $("archiveAdvice").textContent =
        title === "相手別"
          ? "相手ごとの成績を見てみよう。"
          : title + "の成績を見てみよう。";
    });
    pressed(pick, !table.hidden);
    groups.append(pick);
    panel.append(table);
  }
  const opponents = rivals.map(([name], i) => [
    name,
    games.filter((g) => g.rival === i),
  ]);
  if (games.some((g) => g.rival == null))
    opponents.push(["旧CPU", games.filter((g) => g.rival == null)]);
  breakdown("相手別", opponents);
  breakdown(
    "先後別",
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
  selectOne(
    [$("errorsTab"), $("marksTab")],
    marks ? $("marksTab") : $("errorsTab"),
  );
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
          entries.push({
            g,
            id: g.id,
            ply,
            color: p.color,
            board: key.split(" ")[0],
          });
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
    ...entries.map(({ g, ply, color, board }, i) => {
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
      const mini = node("div", "", "miniBoard");
      mini.ariaHidden = "true";
      for (const piece of board
        .replace(/[+/]/g, "")
        .replace(/[1-9]/g, (n) => " ".repeat(+n)))
        mini.append(
          node(
            "i",
            "",
            piece === " "
              ? ""
              : piece === piece.toLowerCase()
                ? "enemy"
                : "own",
          ),
        );
      b.append(
        mini,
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
  $("taskAdvice").textContent = "次の一手を指してみなさい。";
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
        selectOne(result.children, item);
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
  $("taskAdvice").textContent = "実戦と推奨手を比べてみよう。";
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
$("level").onchange = () => centerLevel(+$("level").value);
$("start").onclick = start;
$("mark").onclick = mark;
$("suspend").onclick = () => {
  if (saveBlocked) return;
  // Do not navigate away if the latest snapshot cannot be saved.
  try {
    snapshot(game);
  } catch {
    return pauseForSave();
  }
  navigate("title");
};
$("resign").onclick = () => {
  if (!ongoing() || saveBlocked) return;
  epoch++;
  cpuBookController?.abort();
  cpu.dispose();
  analyst?.pause(false);
  const cancel = () => {
    if (ongoing() && !document.hidden) {
      cpuStatus = "";
      advance();
    }
  };
  if (exitWithoutRecord())
    confirmation(
      "対局を終了しますか？",
      () => {
        try {
          discard(game.id);
        } catch {
          throw new Error(
            "中断データを削除できませんでした。再試行してください。",
          );
        }
        game = null;
        navigate("title", {}, true);
      },
      { message: "手数が短いため棋譜は保存されません。", cancel },
    );
  else
    confirmation(
      "投了しますか？",
      () => {
        closeModal("confirmDialog");
        finish(reverseColor(game.side), "投了");
      },
      { cancel },
    );
};
$("prev").onclick = () => seek(index - 1);
$("next").onclick = () => seek(index + 1);
$("return").onclick = () => {
  variation = null;
  record = reviewRecord;
  render();
};
$("pins").onclick = () =>
  seek(game.marks.find((i) => i > index) ?? game.marks[0]);
$("savePoint").onclick = () => {
  if (variation) return;
  const marked = toggleMark(game, index),
    b = $("moves").children[index];
  b.classList.toggle("marked", marked);
  b.ariaLabel = b.textContent + (marked ? " 要検討" : "");
  save();
  renderInfo();
};
$("black").onclick = () => orient("black");
$("white").onclick = () => orient("white");
$("random").onclick = () => orient("random");
levels.forEach((text, i) => {
  $("level").add(new Option(text, String(i)));
  const option = button("", "levelOption", () => centerLevel(i));
  option.append(node("span", text));
  $("levelWheel").append(option);
});
function scaleWheel() {
  const wheel = $("levelWheel"),
    midpoint = wheel.getBoundingClientRect().left + wheel.clientWidth / 2;
  let best = 0,
    distance = Infinity;
  [...wheel.children].forEach((b, i) => {
    const r = b.getBoundingClientRect(),
      d = Math.abs(r.left + r.width / 2 - midpoint);
    const weight = Math.max(0, 1 - d / (b.offsetWidth * 2.65));
    b.style.opacity = String(0.36 + 0.64 * weight);
    b.firstElementChild.style.transform =
      "scale(" + (0.62 + 0.38 * weight) + ")";
    if (d < distance) {
      distance = d;
      best = i;
    }
  });
  if (wheel.clientWidth && +$("level").value !== best) chooseLevel(best);
}
$("levelWheel").onscroll = scaleWheel;
try {
  $("effects").checked = localStorage.getItem("jyuku:effects") !== "off";
} catch {}
$("effects").onchange = () => {
  try {
    localStorage.setItem("jyuku:effects", $("effects").checked ? "on" : "off");
  } catch {
    notice("設定を保存できませんでした");
  }
};
$("level").value = "3";
for (const el of document.querySelectorAll("[data-go]"))
  el.onclick = () =>
    navigate(
      el.dataset.go,
      el.dataset.go === "settings" ? { from: screen } : {},
    );
$("settingsBack").onclick = () =>
  navigate(route.get("from") === "title" ? "title" : "setup");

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
  if (screen === "setup") centerLevel(+$("level").value);
});
document.addEventListener("visibilitychange", () => {
  logEvent("visibility", { hidden: document.hidden });
  flushDiagnostics();
  if (document.hidden) {
    skipCut();
    clearTimeout(wheelTimer);
    save();
    if (screen === "live" && ongoing()) {
      epoch++;
      cpuBookController?.abort();
      cpu.dispose();
    }
    analyst?.pause();
    remaining?.pause();
    takeStandby()?.forEach(r => r.dispose());
  } else if (analyst && (screen !== "live" || ongoing())) {
    if (screen === "live") {
      if (!saveBlocked && !$("confirmDialog").open) {
        cpuStatus = "";
        advance();
      }
    } else if (screen === "tasks") analyst.focus(index, true);
    else {
      analyst.focus(index, true);
      render();
    }
  } else remaining?.focus(-1, false);
});
window.addEventListener("online", () => {
  bookMarker?.controller?.abort();
  bookMarker = null;
  if (screen === "live" && game) renderLive();
  else if (screen === "review" && game) renderInfo();
});
window.addEventListener("pagehide", () => {
  logEvent("pagehide");
  flushDiagnostics();
  save();
  if (screen === "live" && ongoing()) {
    epoch++;
    cpu.dispose();
    analyst?.pause();
  }
});
window.addEventListener("pageshow", (event) => {
  if (
    event.persisted &&
    !document.hidden &&
    screen === "live" &&
    ongoing() &&
    analyst?.paused &&
    !saveBlocked &&
    !$("confirmDialog").open
  )
    advance();
});
setupFeedback();
installTest($("cpuTest"), $("testStatus"));
$("exportDiagnostics").onclick = () => {
  flushDiagnostics();
  const url = URL.createObjectURL(
    new Blob([diagnosticText()], { type: "application/json" }),
  );
  const link = node("a");
  link.href = url;
  link.download = "shogi-jyuku-diagnostics-" + Date.now() + ".json";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
};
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
    return notice("昇龍の棋譜ファイルを確認してください");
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
          logEvent("service-worker-reload");
          flushDiagnostics();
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
