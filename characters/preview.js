import { Record, Square, handPieceTypes, pieceTypeToStringForBoard as glyph } from "tsshogi";
import { rivals, dress } from "../app/rivals.js";
import { levels } from "../app/search.js";
import { strategies } from "../app/strategies.js";
import { model } from "../app/puppet.js";
import { Motion, ease, gestureMs } from "../app/motion.js";
import { defaults, fields } from "./settings.mjs";

const $ = id => document.getElementById(id);
const stage = $("stage"), target = $("backdrop");
const ranks = "一二三四五六七八九";
const node = (tag, text = "", cls = "") => Object.assign(document.createElement(tag), {textContent:text, className:cls});
for (const id of ["reviewTop","taskTop","reviewPanel","taskPanel"]) $(id).hidden = true;
$("table").hidden = false;
$("table").inert = true;
$("files").replaceChildren(...[..."987654321"].map(c => node("small",c)));
$("ranks").replaceChildren(...[...ranks].map(c => node("small",c)));
function board(hand) {
  const record = new Record();
  if (hand) for (const usi of ["7g7f","3c3d","8h2b+","3a2b"]) {
    record.append(record.position.createMoveByUSI(usi));
  }
  const position = record.position;
  $("board").replaceChildren(...Square.all.map((sq,i) => {
    const piece = position.board.at(sq), cell = node("button","","cell");
    if ([20,23,47,50].includes(i)) cell.classList.add("star");
    if (record.current.move?.to?.equals(sq)) cell.classList.add("last");
    cell.dataset.square = sq.usi;
    if (piece) {
      const name = glyph(piece.type), stone = node("span","","stone"), b = node("b");
      if (piece.color !== "black") stone.classList.add("flip");
      if ("と杏圭全馬龍".includes(name)) stone.classList.add("prom");
      b.append(node("i",name)); stone.append(b); cell.append(stone);
    }
    return cell;
  }));
  for (const [id,color] of [["upper","white"],["lower","black"]]) {
    const area = $(id);
    area.classList.toggle("active",position.color === color);
    area.replaceChildren(...[...handPieceTypes].reverse().flatMap(type => {
      const count = position.hand(color).count(type);
      if (!count) return [];
      const button = node("button",glyph(type));
      if (count > 1) button.append(node("sup",count));
      return [button];
    }));
  }
  $("ply").textContent = record.current.ply + "手目";
  $("turn").textContent = "あなたの手番";
  $("liveEval").textContent = "先手の評価値　—";
  $("last").textContent = hand ? record.current.displayText : "";
}
const status = text => parent.postMessage({type:"preview-status",text},location.origin);
let config = {id:0,rank:3,moving:true,hand:false,action:"even",serial:0,adjustment:defaults()};
let draw, canvas, motion, currentPose, raf, last, time = 0, generation = 0, end = null, legacyAt = -Infinity;
const normalLabel = () => config.moving ? (config.id < 3 ? "既存モーションを再生中" : "既存の表情アニメーションを再生中") : "静止表示";
function apply() {
  const a = config.adjustment;
  stage.style.setProperty("--room-light",a.room/100);
  const actor = target.querySelector(".actor");
  if (actor) {
    actor.style.transform = "translate("+a.x+"%, "+a.y+"%) rotate("+a.angle+"deg) scale("+a.size/100*(a.mirror?-1:1)+", "+a.size/100+")";
    actor.style.filter = "brightness("+a.brightness/100+")";
  }
  if (end && canvas) canvas.style.filter = "brightness("+a.brightness/100+")";
}
function restoreCanvas() {
  if (!end || !canvas) return;
  end = null;
  canvas.className = "actor puppet";
  canvas.removeAttribute("style"); target.replaceChildren(canvas); apply();
}
function trigger() {
  if (!config.moving) return;
  if (config.id >= 3) { legacyAt = time; return; }
  if (!motion || !canvas) return;
  restoreCanvas();
  if (motion.end) { motion = new Motion(config.id); currentPose = null; }
  if (["even","behind","ahead"].includes(config.action)) {
    motion.score({even:0,behind:-500,ahead:500}[config.action],time);
  } else {
    const final = ["win","lose"].includes(config.action);
    motion.react(config.action,time);
    if (final) {
      const rect = canvas.getBoundingClientRect(), size = canvas.offsetWidth * config.adjustment.size/100;
      if (!size) return;
      end = { at:time, cx:rect.x+rect.width/2, cy:rect.y+rect.height/2, size };
      canvas.className = "final-pose"; document.body.append(canvas);
    }
  }
}
function paint(now) {
  raf = requestAnimationFrame(paint);
  if (last !== undefined && now-last < 33) return;
  const dt = last === undefined ? 0 : Math.min(100,now-last);
  last = now; time += dt;
  const phase = time % 4100, blink = Math.max(0,1-Math.abs(phase-3350)/90);
  if (draw && canvas && motion) {
    const next = motion.sample(time);
    currentPose ??= next;
    const follow = 1-Math.exp(-dt/(motion.event==="good"?70:125));
    for (const key in next) currentPose[key] += (next[key]-currentPose[key])*follow;
    draw(canvas,currentPose,blink);
    if (end) {
      const a = config.adjustment, elapsed = time-end.at, fraction = ease(elapsed/650);
      const goal = Math.min(innerWidth*.92,innerHeight*.86,560)*a.zoom/100;
      const size = end.size+(goal-end.size)*fraction;
      const cx = end.cx+(innerWidth/2-end.cx)*fraction, cy = end.cy+(innerHeight/2-end.cy)*fraction;
      Object.assign(canvas.style,{left:cx-size/2+"px",top:cy-size/2+"px",width:size+"px",height:size+"px",
        transform:"rotate("+a.angle+"deg) scaleX("+(a.mirror?-1:1)+")",filter:"brightness("+a.brightness/100+")"});
      if (elapsed >= gestureMs) {
        restoreCanvas(); motion = new Motion(config.id); currentPose = null;
      }
    }
  } else if (config.id >= 3) {
    const age = time-legacyAt;
    stage.classList.toggle("surprise",config.action==="good" && age<520);
    stage.classList.toggle("smile",config.action==="bad" && age<720);
    stage.classList.toggle("blink",blink>.2 && age>=720);
  }
}
function sync() {
  cancelAnimationFrame(raf); last = undefined;
  const moving = config.moving && !document.hidden;
  stage.classList.toggle("moving",moving && config.id>=3);
  if (moving) raf = requestAnimationFrame(paint);
}
async function loadActor() {
  const token = ++generation;
  cancelAnimationFrame(raf);
  if (end) canvas?.remove();
  draw = canvas = motion = currentPose = end = null;
  time = 0; last = undefined; legacyAt = -Infinity;
  stage.classList.remove("moving","smile","surprise","blink");
  dress(target,config.id,config.rank);
  const [name,,strategy] = rivals[config.id];
  $("name").textContent = name+" "+levels[config.rank];
  $("opening").textContent = strategies[strategy] || "おまかせ";
  apply(); status(normalLabel());
  if (config.moving && config.id < 3) {
    status("キャラクターを読み込み中…");
    try {
      const renderer = await model(config.id,config.rank);
      if (token !== generation) return;
      draw = renderer; motion = new Motion(config.id);
      canvas = document.createElement("canvas"); canvas.className = "actor puppet";
      canvas.width = canvas.height = 468; canvas.setAttribute("aria-hidden","true");
      draw(canvas,motion.sample(time),0); target.replaceChildren(canvas); apply(); trigger();
      status(normalLabel());
    } catch { if (token === generation) status("モーションの読み込みに失敗しました（静止画像を表示）"); }
  }
  if (token === generation) sync();
}
function valid(data) {
  return data?.type==="studio-config" && Number.isInteger(data.id) && data.id>=0 && data.id<rivals.length &&
    Number.isInteger(data.rank) && data.rank>=0 && data.rank<levels.length &&
    typeof data.moving==="boolean" && typeof data.hand==="boolean" &&
    ["even","behind","ahead","good","bad","win","lose"].includes(data.action) &&
    Number.isInteger(data.serial) && typeof data.adjustment?.mirror==="boolean" &&
    Object.entries(fields).every(([k,f])=>Number.isInteger(data.adjustment[k])&&data.adjustment[k]>=f.min&&data.adjustment[k]<=f.max);
}
addEventListener("message",e => {
  if (e.origin!==location.origin || e.source!==parent || !valid(e.data)) return;
  const prev=config; config=e.data;
  if (prev.hand!==config.hand) board(config.hand);
  if (prev.id!==config.id || prev.rank!==config.rank || prev.moving!==config.moving) loadActor();
  else {
    apply();
    if (prev.serial!==config.serial) trigger();
  }
});
document.addEventListener("visibilitychange",sync);
board(false); loadActor();
parent.postMessage({type:"preview-ready"},location.origin);
