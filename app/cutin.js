import { gsap } from "gsap";
import { playerName, portrait, sound, silence } from "./feedback.js";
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
  const timeline = animateArt(art,kind);
  overlay.focus({ preventScroll: true });
  return new Promise((resolve) => {
    const timer = setTimeout(skipCut, ms);
    dismiss = () => {
      clearTimeout(timer);
      timeline.kill();
      silence();
      overlay.remove();
      table.inert = false;
      dismiss = null;
      resolve();
    };
    overlay.onclick = skipCut;
  });
}
export function duel(g) {
  return present("duel", 2400, (art) => {
    const opponent = part(art, "duelOpponent");
    dress(opponent, g.rival, g.level);
    part(art, "duelPlayer").style.backgroundImage = "url(" + portrait() + ")";
    part(art, "versus", "VS");
    const top = plate(art, rivals[g.rival]?.[0] ?? "CPU", g.side === "white");
    const bottom = plate(art, playerName(), g.side === "black");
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
  return present(kind, 2500 + delay, (art) => {
    art.style.setProperty("--delay", delay + "ms");
    if (kind === "draw") part(art, "tie", "引き分け");
    else art.setAttribute("aria-label", g.result);
    part(art, "endReason", g.reason);
  });
}
export function moveEffect(move) {
  const target = move.to;
  const cell = document.querySelector(
    '#board [data-square="' + target?.usi + '"]',
  );
  if (!cell) return;
  const box = cell.getBoundingClientRect(),
    fx = part(document.body, "impact promote");
  Object.assign(fx.style, {
    left: box.x + "px",
    top: box.y + "px",
    width: box.width + "px",
    height: box.height + "px",
  });
  const pillar = part(fx, "beam");
  const tl = gsap.timeline({onComplete: () => fx.remove()});
  const stone = cell.querySelector(".stone");
  if (stone) tl.fromTo(stone, {y:-4}, {y:0,duration:.065,ease:"power2.in",clearProps:"transform"},0);
  tl.fromTo(pillar,{scaleX:.12,scaleY:.12,opacity:0},
    {scaleX:1,scaleY:1,opacity:1,duration:.11},.045)
    .to(pillar,{opacity:0,scaleX:.24,scaleY:1.18,duration:.345,ease:"power2.out"},.155);
  if (move.capturedPieceType) {
    const wave = part(fx,"wave");
    tl.fromTo(wave,{scale:.18,opacity:1},{scale:1.85,opacity:0,duration:.38,ease:"power2.out"},.06);
  }
}
function animateArt(art, kind) {
  const tl = gsap.timeline({delay:parseFloat(art.style.getPropertyValue("--delay") || 0)/1000});
  const find = name => art.querySelector("." + name);
  if (kind === "duel") {
    const flash = part(art,"flash");
    tl.call(()=>sound("wind"),[],0)
      .fromTo(flash,{scaleX:0},{scaleX:1,duration:.22},0)
      .to(flash,{opacity:0,duration:.25},.21)
      .from(find("duelOpponent"),{xPercent:-85,opacity:0,duration:.52,ease:"power3.out"},.15)
      .from(find("duelPlayer"),{xPercent:85,opacity:0,duration:.52,ease:"power3.out"},.21)
      .from(art.querySelectorAll(".duelLabel"),{y:12,opacity:0,stagger:.07,duration:.25},.54)
      .from(find("versus"),{scale:2.2,opacity:0,duration:.26,ease:"power3.in"},.78)
      .call(()=>sound("drum",.68),[],1.03)
      .to(art,{opacity:0,duration:.2},2.2);
  } else if (kind !== "draw") {
    const win = kind === "victory";
    tl.call(()=>sound(kind,.72),[],0)
      .fromTo(art,{backgroundPosition:"50% "+(win?"0%":"100%")},
        {backgroundPosition:"50% "+(win?"100%":"0%"),duration:2.45,ease:"power2.out"},0);
    if (win) tl.fromTo(part(art,"glint"),{xPercent:-130},{xPercent:400,duration:.8},.44);
    for(let i=0;i<18;i++) {
      const leaf = part(art,"leaf");
      leaf.style.left = (i*37%98)+"%";
      leaf.style.top = (8+i*23%86)+"%";
      tl.fromTo(leaf,{opacity:0,rotation:i*27},{opacity:.85, duration:.24},i*.042)
        .to(leaf,{y:win?-105:93,x:20*Math.sin(i),rotation:"+=145",opacity:0,duration:1.55},i*.042+.24);
    }
  }
  return tl;
}
