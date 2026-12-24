// Motion is clock-driven. Inputs are always relative to the CPU.
export const types = [
  "balance",
  "active",
  "calm",
  "balance",
  "active",
  "calm",
  "active",
  "balance",
];
const styles = {
  calm: { rate: 1.36, breathe: 1.3, sway: 0.35, tilt: 0.4 },
  active: { rate: 2.25, breathe: 2.8, sway: 2.4, tilt: 1.4 },
  balance: { rate: 1.72, breathe: 2, sway: 1.1, tilt: 0.8 },
};
export const states = ["even", "behind", "ahead", "good", "bad", "win", "lose"];
const clamp = (t) => Math.max(0, Math.min(1, t));
export function ease(t) {
  t = clamp(t);
  return t * t * (3 - 2 * t);
}
export function situation(score, previous) {
  if (score >= 300 || (score > 180 && previous === "ahead")) return "ahead";
  if (score <= -300 || (score < -180 && previous === "behind")) return "behind";
  return "even";
}
export class Motion {
  base = "even";
  candidate = "even";
  since = 0;
  event = null;
  constructor(id) {
    this.type = types[id];
  }
  score(cp, now) {
    const state = situation(cp, this.base);
    if (state !== this.candidate) {
      this.candidate = state;
      this.since = now;
    }
  }
  react(event, now) {
    if (this.end) return;
    this.event = event;
    this.at = now;
    this.end = event === "win" || event === "lose";
  }
  sample(now) {
    if (now - this.since >= 550) this.base = this.candidate;
    if (!this.end && now - this.at >= 1700) this.event = null;
    return pose(
      this.type,
      this.event || this.base,
      now / 1000,
      (now - (this.event ? this.at : this.since + 550)) / 1000,
    );
  }
}
// Neutral values are also interpolation targets between gestures.
export function pose(type, state, t, age) {
  const { rate, breathe, sway, tilt } = styles[type];
  const live = type === "active",
    calm = type === "calm";
  const beat = t * rate,
    breath = Math.sin(beat);
  const nod = Math.sin(Math.PI * ease((age - 0.15) / 0.8));
  const base = {
    x: sway * Math.sin(beat * 0.81),
    shoulder: -breathe * breath,
    y: -breath * 0.7,
    angle: tilt * Math.sin(beat * 0.58),
    hair: sway * Math.sin(beat - 0.74),
    lean: 0,
    brow: 0,
    lid: 0,
    smile: 0,
    surprise: 0,
    worry: 0,
    tears: 0,
    grimace: 0,
    fist: 0,
    smirk: 0,
    jaw: 0,
  };
  switch (state) {
    case "behind":
      base.lid = calm ? 0.45 : 0.05;
      base.worry = live ? 1 : 0.6;
      base.brow = calm ? 2 : 0;
      base.angle += calm ? -2 : live ? -3 : 7;
      base.lean = live ? 0.055 : 0.018;
      base.y += live ? 8 : 4;
      break;
    case "ahead":
      base.smile = live ? 1 : calm ? 0.43 : 0.8;
      base.lid = calm ? 0.35 : 0.08;
      base.shoulder += live ? -4 : 3;
      base.y -= live ? 5 : 2;
      base.angle += live ? -4 : 2;
      break;
    case "good":
      base.brow = -3;
      base.surprise = calm ? 0.48 : 1;
      base.y += calm ? 10 * nod : live ? -8 * nod : -4 * nod;
      base.lean = live ? -0.064 * nod : 0;
      base.angle += live ? -6 : calm ? 1 : 3;
      if (live) {
        base.worry = 1;
        base.tears = ease(age * 2);
      }
      break;
    case "bad":
      base.smile = calm ? 0.42 : 1;
      base.lid = calm ? 0.58 : 0.12;
      if (calm) base.smirk = ease(age);
      if (live) {
        base.jaw = 0.6 + 0.4 * Math.sin(age * 17);
        base.shoulder += base.jaw * 4;
      }
      base.angle += live ? 7 : calm ? -5 : -2;
      base.y += live ? -6 : calm ? -1 : nod * 8;
      break;
    case "win":
      base.smile = 1;
      base.lid = calm ? 0.28 : 0;
      base.shoulder -= calm ? 1 : 4;
      base.y -= live ? 7 : 3;
      base.angle += calm ? -4 : live ? -6 : 1;
      if (live) {
        base.fist = ease((age - 0.08) / 0.43);
        base.jaw = 0.8;
        base.y -= nod * 3;
      }
      break;
    case "lose":
      base.worry = live ? 1 : 0.55;
      base.lid = live ? 0.32 : calm ? 1 : 0.72;
      base.shoulder += live ? 0 : 7 * ease(age);
      base.y += live ? 6 : 12 * ease(age);
      base.angle += calm ? 4 : live ? 6 : -8;
      base.lean = 0.022;
      if (live) {
        base.fist = ease(age * 2);
        base.grimace = 1;
        base.x += Math.sin(age * 32) * 0.9;
      } else if (!calm) base.jaw = nod * 0.55;
      break;
  }
  return base;
}
