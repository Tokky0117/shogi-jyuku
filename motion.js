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
export const gestureMs = 3000;
const styles = {
  calm: { rate: 1.36, breathe: 3.2, sway: 4.2, tilt: 1.9 },
  active: { rate: 2.25, breathe: 5, sway: 8, tilt: 3.6 },
  balance: { rate: 1.72, breathe: 4, sway: 6, tilt: 2.7 },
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
// Keep the lower track advancing. Ease individual channels back to it,
// following the Cubism sample fades and Spine track mixing (REQUIREMENTS.md).
const fade = (t) => (1 - Math.cos(Math.PI * clamp(t))) / 2;
const release = {
  fist: 1050,
  wrist: 1050,
  shoulder: 930,
  x: 930,
  roll: 930,
  lean: 930,
  angle: 800,
  y: 800,
  hair: 660,
};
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
  react(event, now, preview = false) {
    if (this.end) return;
    this.previous = this.event ? this.sample(now) : null;
    this.event = event;
    this.at = now;
    this.end = !preview && (event === "win" || event === "lose");
  }
  sample(now) {
    if (now - this.since >= 550) this.base = this.candidate;
    const age = now - this.at;
    if (!this.end && age >= gestureMs) this.event = null;
    const t = now / 1000;
    const rest = pose(this.type, this.base, t, 0);
    if (!this.event) return rest;
    const gesture = pose(this.type, this.event, t, age / 1000);
    const enter = fade(age / (this.event === "good" ? 280 : 500));
    for (const key in rest) {
      const leave = this.end
        ? 1
        : fade((gestureMs - age) / (release[key] || 740));
      const start = this.previous?.[key] ?? rest[key];
      const upper = start + (gesture[key] - start) * enter;
      rest[key] += (upper - rest[key]) * leave;
    }
    if (enter === 1) this.previous = null;
    return rest;
  }
}
// Smooth, asymmetric accents. Delayed samples drive the tip of each lock.
function pulse(t, start, peak, finish) {
  return (
    ease((t - start) / (peak - start)) * ease((finish - t) / (finish - peak))
  );
}
// Neutral values are also interpolation targets between gestures.
export function pose(type, state, t, age) {
  const { rate, breathe, sway, tilt } = styles[type];
  const live = type === "active",
    calm = type === "calm";
  const beat = t * rate,
    breath = Math.sin(beat);
  const scan = Math.sin(beat * 0.52);
  const look = pulse(t % (live ? 4.4 : 6.2), 0.3, 1.6, 3.7);
  const dip = pulse(age, 0.34, 0.84, 1.52),
    settle = pulse(age, 1.46, 2.07, 2.72);
  const recoil = pulse(age, 0, 0.29, 1.14);
  const laugh =
    pulse(age, 0.18, 0.54, 0.95) +
    0.8 * pulse(age, 0.86, 1.19, 1.55) +
    0.5 * pulse(age, 1.5, 1.83, 2.22);
  const base = {
    x: sway * Math.sin(beat * 0.81),
    roll: tilt * 0.62 * Math.sin(beat * 0.81 - 0.23),
    wrist: 0,
    shoulder: -breathe * breath,
    y: -breath * 2.1,
    angle: tilt * Math.sin(beat * 0.58),
    hair: 0.65 * sway * Math.sin(beat - 0.74),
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
    case "even":
      base.angle += look * (live ? -4 : 3);
      base.y += look * (live ? 6 : 4);
      base.lean = 0.018 * look;
      base.x += look * (live ? 7 : -5);
      break;
    case "behind":
      base.x += scan * (live ? 12 : 7);
      base.roll += scan * (live ? 3 : 1.8);
      base.y += look * 7;
      base.shoulder += look * 4;
      base.angle += scan * 3;
      base.lid = calm ? 0.45 : 0.05;
      base.worry = live ? 1 : 0.6;
      base.brow = calm ? 2 : 0;
      base.angle += calm ? -2 : live ? -3 : 7;
      base.lean = live ? 0.055 : 0.018;
      base.y += live ? 8 : 4;
      break;
    case "ahead":
      base.x -= look * (live ? 13 : 8);
      base.angle += scan * 4;
      base.roll -= look * 3;
      base.y += look * 6;
      base.lean = -0.026 * look;
      base.smile = live ? 1 : calm ? 0.43 : 0.8;
      base.lid = calm ? 0.35 : 0.08;
      base.shoulder += live ? -4 : 3;
      base.y -= live ? 5 : 2;
      base.angle += live ? -4 : 2;
      break;
    case "good":
      base.brow = -3;
      base.surprise = calm ? 0.48 : 1;
      if (calm) {
        base.y += 16 * dip + 7 * settle - 5 * recoil;
        base.shoulder += 6 * dip;
        base.angle += 5 * recoil - 6 * dip;
        base.x += 7 * dip;
        base.lid = 0.62 * dip;
        base.surprise *= 1 - dip;
      } else if (live) {
        base.x += -21 * recoil + 10 * dip - 7 * settle;
        base.roll += -5 * recoil + 3 * dip;
        base.y += -10 * recoil + 11 * dip - 4 * settle;
        base.lean = -0.1 * recoil + 0.033 * dip;
        base.angle += -10 * recoil + 5 * dip - 5 * settle;
        base.shoulder += -6 * recoil + 5 * dip;
        base.worry = 1;
        base.tears = ease(age * 2);
      } else {
        base.x += 14 * recoil - 9 * dip;
        base.angle += 8 * recoil - 6 * dip + 4 * settle;
        base.lean = -0.06 * recoil + 0.05 * dip;
        base.y += -8 * recoil + 9 * dip + 6 * settle;
        base.shoulder += 4 * dip;
      }
      break;
    case "bad":
      base.smile = calm ? 0.42 : 1;
      base.lid = calm ? 0.58 : 0.12;
      if (calm) {
        base.smirk = ease(age);
        base.angle -= 4 + 5 * dip;
        base.x -= 12 * ease(age / 1.4);
        base.roll -= 3 * ease(age / 1.4);
        base.y += 8 * recoil - 5 * dip + 5 * settle;
      } else if (live) {
        base.jaw = 0.2 + 0.8 * laugh;
        base.shoulder += 9 * laugh - 3;
        base.y += 16 * laugh - 7;
        base.x += 12 * dip - 9 * settle;
        base.angle += 7 * recoil - 5 * dip + 6 * settle;
        base.lean = 0.055 * laugh - 0.03;
      } else {
        base.y += 16 * dip + 9 * settle - 6 * recoil;
        base.shoulder += 5 * dip + 3 * settle;
        base.x -= 10 * dip;
        base.angle += 5 * recoil - 6 * dip;
        base.lid += 0.5 * dip;
      }
      break;
    case "win":
      base.smile = 1;
      base.lid = calm ? 0.28 : 0;
      base.shoulder -= calm ? 1 : 4;
      base.y -= live ? 7 : 3;
      base.angle += calm ? -4 : live ? -6 : 1;
      const lift = pulse(age, 0.12, 0.58, 1.25);
      base.x += (live ? 14 : 8) * lift - 7 * settle;
      base.roll += (live ? 4 : 2) * lift - 2 * settle;
      base.y += 9 * recoil - 5 * lift + (calm ? 9 : 6) * settle;
      base.angle += 5 * dip - 4 * settle;
      base.lean = -0.035 * lift;
      if (live) {
        base.fist = ease((age - 0.08) / 0.43);
        base.wrist = -24 * lift + 16 * dip - 21 * settle;
        base.jaw = 0.8;
        base.shoulder += 5 * dip - 3 * settle;
      }
      break;
    case "lose":
      base.worry = live ? 1 : 0.55;
      base.lid = live ? 0.32 : calm ? 1 : 0.72;
      base.shoulder += live ? 0 : 7 * ease(age);
      base.y += live ? 6 : 12 * ease(age);
      base.angle += calm ? 4 : live ? 6 : -8;
      const bow = ease((age - 0.35) / 1.15);
      base.x += -9 * recoil + (live ? 13 : 7) * bow;
      base.roll += -3 * recoil + 3 * bow;
      base.lean = 0.032 * bow - 0.045 * recoil;
      base.y += -8 * recoil + 5 * bow - 5 * settle;
      base.shoulder += 5 * bow - 3 * settle;
      base.angle += 4 * bow - 6 * recoil;
      if (live) {
        base.fist = ease(age * 2);
        base.grimace = 1;
        base.wrist = -18 * dip + 23 * bow + 3 * Math.sin(age * 22) * settle;
        base.x += Math.sin(age * 32) * 0.9;
      } else if (!calm) base.jaw = dip * 0.55;
      break;
  }
  // Chest leads the nod, head follows, ornament trails.
  if (["good", "bad", "win", "lose"].includes(state)) {
    const lead =
      pulse(age, 0.22, 0.7, 1.38) + 0.65 * pulse(age, 1.35, 1.88, 2.54);
    base.roll += (live ? 3 : 1.8) * (lead - recoil);
    base.shoulder += 3 * lead;
    base.hair += (live ? 4 : 2.8) * (pulse(age, 0.52, 1.03, 1.74) - settle);
  }
  base.hair +=
    2.8 *
    (pulse(age, 0.21, 0.54, 1.35) - recoil) *
    Number(state === "good" || state === "bad");
  return base;
}
