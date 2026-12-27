import { rivals } from "../app/rivals.js";
import { levels } from "../app/search.js";
import { names, fields, defaults, fresh, encode, decode, storageKey } from "./settings.mjs";
const $ = id => document.getElementById(id);
const frame = $("preview");
let settings = fresh(), action = "even", serial = 0, ready = false;
const motionNames = { even:"通常", behind:"劣勢", ahead:"優勢", good:"好手への反応", bad:"悪手への反応", win:"勝利", lose:"敗北" };
try {
  const saved = localStorage.getItem(storageKey);
  if (saved) settings = decode(saved);
  $("save-status").textContent = saved ? "端末の設定を復元しました" : "調整はこの端末に自動保存されます";
} catch { $("save-status").textContent = "保存済み設定を読み込めませんでした"; }
$("who").replaceChildren(...rivals.map(([name], id) => new Option(name, id)));
$("rank").replaceChildren(...levels.map((name, id) => new Option(name, id)));
$("rank").value = "3";
$("moving").checked = !matchMedia("(prefers-reduced-motion: reduce)").matches;
const name = () => names[+$("who").value];
const active = () => settings[name()];
function save() {
  try {
    localStorage.setItem(storageKey, encode(settings));
    $("save-status").textContent = "端末に保存済み";
  } catch { $("save-status").textContent = "端末に保存できません。書き出しで保存してください"; }
}
function send() {
  if (!ready) return;
  frame.contentWindow.postMessage({ type:"studio-config", id:+$("who").value, rank:+$("rank").value,
    moving:$("moving").checked, hand:$("hand").checked, action, serial, adjustment:active() }, location.origin);
}
function layout() {
  const [w,h] = $("device").value.split(",").map(Number);
  const area = $("viewport"), k = Math.min(area.clientWidth / w, area.clientHeight / h, 1);
  Object.assign(frame.style, { width:w+"px", height:h+"px", transform:"scale("+k+")" });
  Object.assign($("preview-wrap").style, { width:w*k+"px", height:h*k+"px" });
}
new ResizeObserver(layout).observe($("viewport"));
$("device").onchange = layout;
frame.addEventListener("load", () => { ready = true; send(); });
window.addEventListener("message", e => {
  if (e.origin !== location.origin || e.source !== frame.contentWindow) return;
  if (e.data?.type === "preview-ready") { ready = true; send(); }
  if (e.data?.type === "preview-status") $("preview-status").textContent = e.data.text;
});
function updateActions() {
  const modern = +$("who").value < 3, moving = $("moving").checked;
  for (const button of $("actions").children) {
    button.disabled = !moving || (!modern && ["behind","ahead","win","lose"].includes(button.dataset.action));
    button.setAttribute("aria-pressed", button.dataset.action === action);
  }
  $("motion-info").textContent = modern ? "7種類の既存モーション・終局拡大に対応" : "既存の表情・反応のみ（終局拡大なし）";
  $("zoom").disabled = !modern;
}
for (const [key,label] of Object.entries(motionNames)) {
  const b = document.createElement("button");
  b.textContent = label; b.dataset.action = key;
  b.onclick = () => { action = key; serial++; updateActions(); send(); };
  $("actions").append(b);
}
for (const [key,field] of Object.entries(fields)) {
  const label = document.createElement("label"); label.className = "slider";
  const title = document.createElement("span"), out = document.createElement("output"), input = document.createElement("input");
  title.textContent = field.label; out.htmlFor = key; input.id = key; input.type = "range";
  Object.assign(input, { min:field.min, max:field.max, step:field.step });
  input.oninput = () => { active()[key] = +input.value; out.textContent = input.value + field.unit; save(); send(); };
  label.append(title,out,input); $("sliders").append(label);
}
function reflect() {
  for (const [key,field] of Object.entries(fields)) {
    $(key).value = active()[key];
    $(key).previousElementSibling.textContent = active()[key] + field.unit;
  }
  $("mirror").checked = active().mirror; updateActions(); send();
}
$("who").onchange = () => { action = "even"; serial++; reflect(); };
$("rank").onchange = () => { action = "even"; serial++; reflect(); };
$("moving").onchange = () => { action = "even"; serial++; reflect(); };
$("hand").onchange = send;
$("mirror").onchange = () => { active().mirror = $("mirror").checked; save(); send(); };
$("reset").onclick = () => { settings[name()] = defaults(); save(); reflect(); };
$("export").onclick = () => {
  const url = URL.createObjectURL(new Blob([encode(settings)], {type:"application/json"}));
  const link = document.createElement("a"); link.href = url; link.download = "character-adjustments.json";
  link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
};
$("import").onclick = () => $("file").click();
$("file").onchange = async () => {
  const file = $("file").files[0]; if (!file) return;
  try {
    if (file.size > 100000) throw Error("設定ファイルが大きすぎます");
    settings = decode(await file.text()); save(); reflect();
  } catch (e) { $("save-status").textContent = "読み込み失敗：" + e.message; }
  finally { $("file").value = ""; }
};
reflect(); layout();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {
  $("save-status").textContent = "オフライン対応の準備に失敗しました";
});
