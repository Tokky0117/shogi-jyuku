import { rivals, dress } from "./rivals.js";
import { levels } from "./search.js";
import { model } from "./puppet.js";
import { Motion, ease, gestureMs } from "./motion.js";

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
  [...rivals.map(([name], i) => [i, name]), ["vrm", "3D試作（VRM）"]],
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
  zoom = 1,
  vrmPreview,
  pending;
function tick(now) {
  frame = requestAnimationFrame(tick);
  if (last && now - last < 33) return;
  const dt = last ? Math.min(vrmPreview ? 1000 : 100, now - last) : 0;
  last = now;
  time += dt;
  paint(dt);
}
function paint(dt) {
  if (vrmPreview) { vrmPreview.update(dt / 1000); return; }
  const name = action.value;
  const phase = time % (draw ? 4100 : 3400);
  const blink = Math.max(0, 1 - Math.abs(phase - (draw ? 3350 : 2600)) / 90);
  if (draw) {
    const age = time - controller.at;
    const end = ["win", "lose"].includes(controller.event);
    const next = controller.sample(time);
    currentPose ??= next;
    const mix = 1 - Math.exp(-dt / (controller.event === "good" ? 70 : 105));
    for (const key in next)
      currentPose[key] += (next[key] - currentPose[key]) * mix;
    draw(canvas, currentPose, blink);
    const goal = end
      ? 1 + 0.12 * ease(age / 650) * ease((gestureMs - age) / 860)
      : 1;
    zoom += (goal - zoom) * mix;
    canvas.style.transform = "scale(" + zoom + ")";
    canvas.style.transformOrigin = "center 30%";
  } else {
    const expression =
      name !== "even" && phase < 1700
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
  const isVRM = who.value === "vrm";
  const pilot = isVRM || id < 3;
  pending?.abort();
  vrmPreview?.dispose();
  vrmPreview = null;
  controller = null;
  rank.disabled = isVRM;
  rank.closest("label").hidden = isVRM;
  $("settingsPanel").classList.toggle("vrm", isVRM);
  $("vrmCredits").hidden = !isVRM;
  $("vrmStatus").hidden = true;
  $("vrmRetry").hidden = true;
  play.disabled = false;
  $("buttons").hidden = !pilot;
  $("buttons").inert = true;
  $("legacy").hidden = pilot;
  $("settingsPanel").classList.toggle("pilot", pilot);
  const actions = pilot ? ["even", "behind", "ahead"] : ["even", "good", "bad"];
  options(
    action,
    actions.map((key) => [key, labels[key]]),
    params.get("action") && token === 1 ? params.get("action") : action.value,
  );
  reflect();
  cancelAnimationFrame(frame);
  time = paused ? 750 : 0;
  zoom = 1;
  currentPose = draw = null;
  stage.className = "";
  stage.style.removeProperty("--face");
  dress(target, id, level);
  if (isVRM) {
    pending = new AbortController();
    const signal = pending.signal;
    $("vrmStatus").textContent = "3Dモデルを読み込み中…";
    $("vrmStatus").hidden = false;
    play.disabled = true;
    const error = setTimeout(()=>{ if(token === version) pending?.abort(); },45000);
    try {
      const { createPreview } = await import("./vrm-demo.js");
      const preview = await createPreview(target, action.value, signal);
      if (token !== version) { preview.dispose(); return; }
      vrmPreview = preview;
      // Standalone visitors can also reopen the preview offline after preparation.
      if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>{});
      $("vrmStatus").hidden = true;
      $("buttons").inert = false;
      play.disabled = false;
    } catch (err) {
      if (token !== version) return;
      console.warn("VRM preview:", err.message);
      $("vrmStatus").textContent = "3Dモデルを表示できませんでした";
      $("vrmRetry").hidden = false;
      return;
    } finally {
      clearTimeout(error);
    }
  } else if (id < 3) {
    try {
      const renderer = await model(id, level);
      if (token !== version) return;
      controller = new Motion(id);
      controller.base = controller.candidate = action.value;
      draw = renderer;
      $("buttons").inert = false;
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
function reflect() {
  for (const button of document.querySelectorAll("button[data-state]"))
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.state === action.value),
    );
  history.replaceState(
    null,
    "",
    "?" +
      new URLSearchParams({
        who: who.value,
        rank: rank.value,
        action: action.value,
      }),
  );
}
for (const button of document.querySelectorAll("button[data-state]"))
  button.onclick = () => {
    action.value = button.dataset.state;
    if (vrmPreview) vrmPreview.setState(action.value, paused);
    else if (controller) controller.base = controller.candidate = action.value;
    reflect();
    if (paused) {
      currentPose = null;
      paint(0);
    }
  };
for (const button of document.querySelectorAll("button[data-reaction]"))
  button.onclick = () => {
    if (vrmPreview) vrmPreview.react(button.dataset.reaction);
    else if (controller) controller.react(button.dataset.reaction, time, true);
    else return;
    if (paused) {
      paused = false;
      sync();
    }
  };
for (const input of [who, rank, action]) input.onchange = reset;
play.onclick = () => {
  paused = !paused;
  sync();
};
$("vrmRetry").onclick = reset;
document.addEventListener("visibilitychange", sync);
reset();
