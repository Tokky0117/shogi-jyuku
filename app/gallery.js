import { rivals, dress } from "./rivals.js";
import { levels } from "./search.js";
import { model } from "./puppet.js";
import { Motion, states, ease, gestureMs } from "./motion.js";

const $ = (id) => document.getElementById(id);
const stage = $("stage"),
  target = $("backdrop"),
  who = $("who"),
  rank = $("rank"),
  action = $("action"),
  play = $("play");
const labels = {
  even: "通常",
  behind: "劣勢",
  ahead: "優勢",
  good: "好手への反応",
  bad: "悪手への反応",
  win: "勝利",
  lose: "敗北",
};
const params = new URLSearchParams(location.search);
function options(select, items, initial) {
  select.replaceChildren(
    ...items.map(([value, label]) => new Option(label, value)),
  );
  if (items.some(([value]) => String(value) === initial))
    select.value = initial;
}
options(
  who,
  rivals.map(([name], i) => [i, name]),
  params.get("who"),
);
options(
  rank,
  levels.map((level, i) => [i, level]),
  params.get("rank") || "3",
);
let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
let frame,
  version = 0,
  last = 0,
  time = 0,
  canvas,
  draw,
  controller,
  currentPose,
  cycle = -1;
function tick(now) {
  frame = requestAnimationFrame(tick);
  if (last && now - last < 33) return;
  const dt = last ? Math.min(100, now - last) : 0;
  last = now;
  time += dt;
  paint(dt);
}
function paint(dt) {
  const name = action.value;
  const period = draw ? gestureMs + 900 : 3400;
  const phase = time % period,
    n = Math.floor(time / period);
  const reaction = name === "good" || name === "bad";
  const end = name === "win" || name === "lose";
  const blink = Math.max(0, 1 - Math.abs(phase - (draw ? 3270 : 2600)) / 90);
  if (draw) {
    if (cycle !== n) {
      cycle = n;
      controller = new Motion(+who.value);
      if (reaction || end) controller.react(name, time - phase);
      else controller.base = controller.candidate = name;
    }
    if (end && phase >= gestureMs) controller.event = null;
    const next = controller.sample(time);
    currentPose ??= next;
    const mix = 1 - Math.exp(-dt / (name === "good" ? 70 : 125));
    for (const key in next)
      currentPose[key] += (next[key] - currentPose[key]) * mix;
    draw(canvas, currentPose, blink);
    const zoom = end
      ? 1 + 0.14 * ease(phase / 650) * (1 - ease((phase - gestureMs) / 780))
      : 1;
    canvas.style.transform = "scale(" + zoom + ")";
    canvas.style.transformOrigin = "center 30%";
  } else {
    const expression =
      reaction && phase < 1700
        ? name === "good"
          ? "surprise"
          : "smile"
        : blink > 0.2
          ? "blink"
          : "";
    stage.classList.toggle("surprise", expression === "surprise");
    stage.classList.toggle("smile", expression === "smile");
    stage.style.setProperty(
      "--face",
      { surprise: "66.6667%", smile: "100%", blink: "33.3333%" }[expression] ||
        "0%",
    );
  }
}
function sync() {
  cancelAnimationFrame(frame);
  last = 0;
  const stopped = paused || document.hidden;
  stage.classList.toggle("paused", stopped);
  play.textContent = paused ? "再生" : "一時停止";
  if (!stopped) frame = requestAnimationFrame(tick);
}
async function reset() {
  const token = ++version,
    id = +who.value,
    level = +rank.value;
  const actions = id < 3 ? states : ["even", "good", "bad"];
  options(
    action,
    actions.map((key) => [key, labels[key]]),
    action.value || params.get("action"),
  );
  history.replaceState(
    null,
    "",
    "?" + new URLSearchParams({ who: id, rank: level, action: action.value }),
  );
  cancelAnimationFrame(frame);
  time = paused ? 750 : 0;
  cycle = -1;
  currentPose = draw = null;
  stage.className = "";
  stage.style.removeProperty("--face");
  dress(target, id, level);
  if (id < 3) {
    try {
      const renderer = await model(id, level);
      if (token !== version) return;
      draw = renderer;
      canvas = document.createElement("canvas");
      canvas.width = canvas.height = 468;
      canvas.className = "actor puppet";
      target.replaceChildren(canvas);
    } catch {
      if (token !== version) return;
      target.textContent = "キャラクターを読み込めませんでした";
      return;
    }
  } else stage.classList.add("moving");
  paint(0);
  sync();
}
for (const input of [who, rank, action]) input.onchange = reset;
play.onclick = () => {
  paused = !paused;
  sync();
};
document.addEventListener("visibilitychange", sync);
reset();
