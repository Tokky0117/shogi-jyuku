import { Howl } from "howler";

const key = "jyuku:profile";
let profile = {};
try { profile = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
export const playerName = () => profile.name?.trim() || "あなた";
export const portrait = () => "avatar" + (profile.avatar || 0) + ".webp";
let sounds;
export function sound(name, volume = 1) {
  if (!profile.sound || document.hidden) return;
  sounds ??= new Howl({src:["tones.mp3"], sprite:{
    move:[0,260], capture:[500,260], click:[1000,210], wind:[1500,345],
    drum:[2000,900], victory:[3000,1880], defeat:[5000,1950],
  }});
  const id = sounds.play(name);
  sounds.volume(volume, id);
}
export function silence() { sounds?.stop(); }
export function setupFeedback() {
  const input = document.getElementById("playerName");
  const toggle = document.getElementById("sound");
  const avatars = [...document.querySelectorAll("#avatars button")];
  const save = () => {
    try { localStorage.setItem(key, JSON.stringify(profile)); }
    catch { document.getElementById("profileError").hidden = false; }
  };
  input.value = profile.name || "";
  input.oninput = () => { profile.name = input.value; save(); };
  toggle.checked = !!profile.sound;
  toggle.onchange = () => {
    profile.sound = toggle.checked;
    save();
    if (toggle.checked) sound("move");
    else silence();
  };
  const select = () => avatars.forEach((el,i) =>
    el.setAttribute("aria-pressed", String(i === (profile.avatar || 0))));
  select();
  avatars.forEach((el,i) => el.onclick = () => { profile.avatar = i; select(); save(); });
  let down;
  const clear = () => { down?.classList.remove("pressing"); down = null; };
  document.addEventListener("pointerdown", e => {
    clear();
    const b = e.target.closest("button:enabled");
    if (!b || b.closest("#board,.cutin") || !e.isPrimary) return;
    down = b;
    b.classList.add("pressing");
  },true);
  for (const event of ["pointerup","pointercancel","scroll"]) document.addEventListener(event,clear,true);
  window.addEventListener("blur",clear);
  document.addEventListener("visibilitychange",()=>{clear(); if(document.hidden) silence();});
  document.addEventListener("click", e => {
    const b = e.target.closest("button:enabled");
    if (!b || b.closest("#board,.cutin,.hand,#lower,#upper")) return;
    if (b.matches("#next,#prev,.move,.pvMove")) sound("move",.4);
    else sound("click",.55);
  },true);
}
