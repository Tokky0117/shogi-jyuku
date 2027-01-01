import { dress, rivals } from "./rivals.js";
import { list } from "./storage.js";

export function streak(game, games) {
  let count = 0,
    result;
  for (const g of games) {
    if (g.startPly != null || g.level !== game.level || g.rival !== game.rival)
      continue;
    result ??= g.result;
    if (g.result !== result || !["勝ち", "負け"].includes(result)) break;
    count++;
  }
  return count < 2 ? 0 : result === "勝ち" ? count : -count;
}
function part(parent, cls, text = "") {
  const el = document.createElement("span");
  el.className = cls;
  el.textContent = text;
  parent.append(el);
  return el;
}
function plate(parent, name, first) {
  const label = part(parent, "duelLabel");
  part(label, "duelName", name);
  part(label, first ? "sente" : "gote", first ? "先手" : "後手");
  return label;
}
let dismiss;
export function skipCut() {
  dismiss?.();
}
function present(kind, ms, render) {
  skipCut();
  const overlay = document.createElement("button");
  overlay.type = "button";
  overlay.className = "cutin";
  const art = part(overlay, "cutArt " + kind);
  render(art);
  overlay.title = "タップでスキップ";
  const table = document.getElementById("table");
  table.inert = true;
  document.body.append(overlay);
  overlay.focus({ preventScroll: true });
  return new Promise((resolve) => {
    const timer = setTimeout(skipCut, ms);
    dismiss = () => {
      clearTimeout(timer);
      overlay.remove();
      table.inert = false;
      dismiss = null;
      resolve();
    };
    overlay.onclick = skipCut;
  });
}
export function duel(g) {
  return present("duel", 2450, (art) => {
    const opponent = part(art, "duelOpponent");
    dress(opponent, g.rival, g.level);
    part(art, "duelPlayer");
    part(art, "versus", "VS");
    const top = plate(art, rivals[g.rival]?.[0] ?? "CPU", g.side === "white");
    const bottom = plate(art, "あなた", g.side === "black");
    list()
      .then((games) => {
        const wins = streak(g, games);
        if (wins && art.isConnected)
          part(wins > 0 ? bottom : top, "winCount", Math.abs(wins) + "連勝");
      })
      .catch(() => {});
  });
}
export function resultCut(g, delay) {
  const kind =
    g.result === "勝ち" ? "victory" : g.result === "負け" ? "defeat" : "draw";
  return present(kind, 2200 + delay, (art) => {
    art.style.setProperty("--delay", delay + "ms");
    if (kind === "draw") part(art, "tie", "引き分け");
    else art.setAttribute("aria-label", g.result);
    part(art, "endReason", g.reason);
  });
}
export function effectType(move, checked) {
  return checked
    ? "check"
    : move.promote
      ? "promote"
      : move.capturedPieceType
        ? "capture"
        : "land";
}
export function moveEffect(move, p) {
  const type = effectType(move, p.checked);
  const target = p.checked ? p.board.findKing(p.color) : move.to;
  const cell = document.querySelector(
    '#board [data-square="' + target?.usi + '"]',
  );
  if (!cell) return;
  const box = cell.getBoundingClientRect(),
    fx = part(document.body, "impact " + type);
  Object.assign(fx.style, {
    left: box.x + "px",
    top: box.y + "px",
    width: box.width + "px",
    height: box.height + "px",
  });
  if (type === "check") {
    const text = part(fx, "checkWord", "王手");
    text.style.left = box.left > innerWidth / 2 ? "-150%" : "110%";
    text.style.fontSize = box.width * 0.63 + "px";
  }
  if (type === "capture" || type === "promote") {
    for (let i = 0; i < 14; i++) {
      const dot = part(fx, "spark");
      const angle = (i * 2 * Math.PI) / 14;
      const r = box.width * (0.75 + (i % 4) * 0.18);
      const x =
        type === "promote" ? box.width * (i / 14 - 0.5) : Math.cos(angle) * r;
      const y = type === "promote" ? -r : Math.sin(angle) * r;
      dot.animate(
        [
          { transform: "scale(.3)" },
          { opacity: 1, offset: 0.45 },
          {
            transform: "translate(" + x + "px," + y + "px) rotate(150deg)",
            opacity: 0,
          },
        ],
        { duration: type === "promote" ? 350 : 250, fill: "forwards" },
      );
    }
  }
  setTimeout(() => fx.remove(), 650);
}
