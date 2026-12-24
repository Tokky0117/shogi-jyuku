import { model } from "./puppet.js";
import { Motion, ease, gestureMs } from "./motion.js";

export const reduceMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
export function animate(target, id, rank) {
  // The other five portraits retain their original reactions until the
  // three shared motion profiles have been qualified on iPhone.
  if (id == null || id < 0 || id > 2 || reduceMotion()) return;
  const motion = new Motion(id),
    canvas = document.createElement("canvas");
  canvas.className = "actor puppet";
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = canvas.height = 468;
  let render,
    frame,
    disposed = false,
    last = -Infinity,
    nextBlink = performance.now() + 2200;
  let ending,
    finish,
    timer,
    pose,
    interval = 1000 / 30,
    slow = 0;
  function loop(now) {
    frame = requestAnimationFrame(loop);
    const elapsed = now - last;
    if (elapsed < interval - 0.25) return;
    last = now;
    const start = performance.now();
    if (now - nextBlink > 175) nextBlink = now + 2800 + Math.random() * 2200;
    const blink =
      now < nextBlink ? 0 : Math.sin(((now - nextBlink) * Math.PI) / 175);
    const targetPose = motion.sample(now);
    const follow =
      1 - Math.exp(-elapsed / (motion.event === "good" ? 70 : 125));
    if (!pose) pose = targetPose;
    for (const key in pose) pose[key] += (targetPose[key] - pose[key]) * follow;
    render(canvas, pose, blink);
    if (ending) {
      const { x, y, w, at } = ending;
      const fraction = ease((now - at) / 650);
      const size = Math.min(innerWidth * 0.92, innerHeight * 0.86, 560);
      const dx = (innerWidth / 2 - x - w / 2) * fraction,
        dy = (innerHeight / 2 - y - w / 2) * fraction;
      canvas.style.transform =
        "translate(" +
        dx +
        "px," +
        dy +
        "px) scale(" +
        (1 + fraction * (size / w - 1)) +
        ")";
    }
    if (performance.now() - start > 10 && ++slow === 8) {
      interval = 1000 / 20;
      canvas.width = canvas.height = 312;
    }
  }
  function visibility() {
    cancelAnimationFrame(frame);
    if (document.hidden) {
      finish?.();
      return;
    }
    if (render && !disposed) frame = requestAnimationFrame(loop);
  }
  function destroy() {
    disposed = true;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", visibility);
    canvas.remove();
    finish?.();
  }
  model(id, rank)
    .then((draw) => {
      if (disposed) return;
      render = draw;
      render(canvas, motion.sample(performance.now()), 0);
      target.replaceChildren(canvas);
      document.addEventListener("visibilitychange", visibility);
      visibility();
    })
    .catch(destroy);
  return {
    destroy,
    score(cp) {
      motion.score(cp, performance.now());
    },
    react(good) {
      motion.react(good ? "good" : "bad", performance.now());
    },
    outcome(won) {
      if (!render || document.hidden || disposed || reduceMotion()) return;
      const { x, y, width: w } = canvas.getBoundingClientRect();
      if (!w) return;
      ending = { x, y, w, at: performance.now() };
      motion.react(won ? "win" : "lose", ending.at);
      canvas.className = "final-pose";
      Object.assign(canvas.style, {
        left: x + "px",
        top: y + "px",
        width: w + "px",
        height: w + "px",
      });
      document.body.append(canvas);
      return new Promise((resolve) => {
        finish = resolve;
        timer = setTimeout(resolve, gestureMs);
      });
    },
  };
}
