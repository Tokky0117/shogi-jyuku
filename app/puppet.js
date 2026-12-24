import { parts, haori, seams, fabrics } from "./rivals.js";

// Anchors in the original 312px portrait. The lower head outline crosses
// the neck below the chin and separates the locks that rest on the shoulders.
const anatomy = [
  {
    cx: 167,
    eye: 117,
    lip: 161,
    head: "M0 0H312V199H204L190 184Q167 204 144 184L130 198H0Z",
    lock: "M80 118L100 119 100 170 80 170Z",
    pivot: [90, 118],
  },
  {
    cx: 159,
    eye: 109,
    lip: 157,
    head: "M0 0H312V171H198L184 177Q159 207 135 178L120 171H0Z",
    lock: "M36 36L83 26 70 68 55 79 35 87Z",
    pivot: [70, 48],
  },
  {
    cx: 156,
    eye: 116,
    lip: 161,
    head: "M0 0H312V136L260 182 227 151 185 178Q157 208 129 178L94 148 73 132H0Z",
    lock: "M225 110L236 113 239 173 224 173Z",
    pivot: [230, 110],
  },
];
const rad = Math.PI / 180;
function shape(c, d, color, stroke, width = 1) {
  const p = new Path2D(d);
  if (color) {
    c.fillStyle = color;
    c.fill(p);
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke(p);
  }
}
function rotate(c, x, y, deg) {
  c.translate(x, y);
  c.rotate(deg * rad);
  c.translate(-x, -y);
}
// Forearm, sleeve, wrist and curled fingers. The elbow stays by the torso.
function arm(c, m, level) {
  if (m.fist < 0.01) return;
  c.save();
  const x = 55 + 19 * m.grimace,
    y = 342 - m.fist * (181 - 46 * m.grimace) + m.wrist;
  c.translate(x, y);
  c.rotate((-13 + m.wrist * 0.25 + 23 * m.grimace + 9 * (1 - m.fist)) * rad);
  const ink = "#733c36",
    skin = "#ffdfc7";
  shape(c, "M-15 12L-18 70H31L15 8Z", skin, ink, 1.6);
  shape(c, "M-16 11L-17 32 15 37 16 9Z", "#e9ac90");
  shape(c, "M-23 33Q4 39 26 30L45 205H-47Z", "#fff3db", "#402835", 1.8);
  shape(
    c,
    "M-31 40Q0 54 34 36L69 228H-77L-45 98Z",
    fabrics[level],
    "#262334",
    2,
  );
  shape(c, "M-32 48Q0 60 35 44M-33 54Q1 67 36 50", null, seams[level], 2.4);
  shape(c, "M-31 59L-5 96 -19 89 -40 152Z", "#17152966");
  c.translate(0, 10 - 9 * m.fist);
  shape(
    c,
    "M-22 -12Q-28 -7 -21 8L-14 22Q-2 28 14 21L23 7Q29 -8 18 -17Z",
    skin,
    ink,
    1.5,
  );
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(-20 + 11 * i, [0, -5, -6, -3][i]);
    c.rotate((i - 2) * 0.07);
    shape(
      c,
      "M-4 -10Q-4 -19 4 -18Q10 -18 10 -11L10 0Q10 7 2 6Q-5 6 -4 0Z",
      skin,
      ink,
      1.35,
    );
    shape(c, "M-3 -2Q3 0 9 -3L9 0Q6 7 -2 4Z", "#edb496");
    c.restore();
  }
  shape(
    c,
    "M19 16Q28 11 25 3L16 -10Q11 -15 7 -10L-5 -2Q-8 3 -1 5Q5 6 11 1L13 9",
    skin,
    ink,
    1.6,
  );
  shape(c, "M-5 -1L1 -4Q5 -3 2 2", "#ffede3", "#cf917d", 0.8);
  c.restore();
}

function face(c, img, a, m, blink) {
  const { cx: x, eye: y, lip } = a;
  // Small expression regions share the neutral portrait's gaze and pivot.
  function patch(row, left, top, w, h, amount, dy = 0, scale = 1) {
    if (amount <= 0.001) return;
    c.save();
    c.globalAlpha = Math.min(1, amount);
    c.drawImage(
      img,
      left,
      row * 312 + top,
      w,
      h,
      left,
      top + dy + (h * (1 - scale)) / 2,
      w,
      h * scale,
    );
    c.restore();
  }
  const lid = Math.max(blink, m.lid);
  for (const side of [-1, 1]) {
    const mid = x + side * 28;
    const left = mid - 20;
    if (lid > 0.79) {
      patch(1, left, y - 15, 40, 31, 1);
    } else {
      // Lower the top lid without a second visible lash underneath it.
      const height = 1 - lid * 0.64;
      if (lid > 0) patch(1, left, y - 14, 40, 28, 1);
      const row = m.surprise > 0.45 ? 2 : m.smile > 0.63 ? 3 : 0;
      patch(row, left, y - 14, 40, 28, 1, lid * 1.4, height);
      // Lift/rotate each brow around the inside edge.
      c.save();
      rotate(
        c,
        mid - side * 12,
        y - 17,
        side * (m.worry * 13 - m.surprise * 3),
      );
      patch(2, left, y - 25, 40, 13, m.surprise, m.brow);
      patch(0, left, y - 24, 40, 14, m.worry, m.brow - 3 * m.worry);
      c.restore();
    }
    if (m.tears > 0.01) {
      c.save();
      c.globalAlpha = m.tears;
      c.translate(mid, y + 6);
      c.scale(side, 1);
      shape(c, "M-9 0Q1 3 14 -1Q13 6 4 4Z", "#c6eeffda", "#effcff");
      shape(c, "M12 3Q8 12 13 11Q17 10 12 3Z", "#9dd7ee", "#fff");
      c.restore();
    }
  }
  const speaking = m.surprise > 0.42;
  if (speaking) patch(2, x - 23, lip - 10, 46, 22, 1);
  else if (m.smile > 0.2)
    patch(3, x - 24, lip - 10, 48, 22, Math.min(1, m.smile * 1.8));
  if (speaking) return;
  if (m.worry > 0.05 || m.smirk > 0.05 || m.grimace > 0.05 || m.jaw > 0.05) {
    c.save();
    c.translate(x, lip);
    c.globalAlpha = Math.min(
      1,
      Math.max(m.worry, m.smirk, m.grimace, m.jaw * 2),
    );
    const ink = "#803c38";
    // Sample the same cheek to cover the relaxed mouth beneath the new line.
    c.drawImage(img, x - 18, lip - 8, 35, 4, -18, -4, 35, 10);
    if (m.grimace > 0.2) {
      shape(
        c,
        "M-16 4Q-11 -5 0 -4Q12 -5 17 4Q10 1 0 2Q-10 1 -16 4Z",
        "#fff8ed",
        ink,
        1.35,
      );
      shape(c, "M-12 0Q0 -2 13 0", null, "#b9988b");
    } else if (m.jaw > 0.05 && m.smile > 0.5) {
      shape(
        c,
        "M-19 -2Q0 3 19 -2Q0 " + (10 + 16 * m.jaw) + " -19 -2",
        "#8f383c",
        ink,
      );
      shape(c, "M-17 -1Q0 2 17 -1Q0 8 -17 -1", "#fff9f1");
    } else if (m.jaw > 0.05) {
      shape(c, "M-6 0Q-1 -3 6 0Q1 5 -6 0", "#994643", ink);
    } else if (m.smirk > 0.05) {
      shape(c, "M-10 0Q6 4 17 -5", null, ink, 1.25);
    } else {
      shape(c, "M-15 0 Q0 -3 15 0", null, "#ffdfcb", 5);
      shape(c, "M-13 1Q0 -2 13 1", null, ink, 1.25);
    }
    c.restore();
  }
}
export async function model(id, rank) {
  const cloth = new Image();
  cloth.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      haori(id, rank).replace("<svg ", '<svg width="624" height="624" '),
    );
  const [{ canvas: img }] = await Promise.all([parts(id), cloth.decode()]);
  const a = anatomy[id],
    x = a.cx;
  const head = new Path2D(a.head),
    lock = new Path2D(a.lock);
  const body = new Path2D("M0 0H312V312H0Z " + a.head);
  const skin = id === 1 ? "#ffdfc6" : "#ffe4d8";
  const layer = document.createElement("canvas");
  layer.width = layer.height = 312;
  const b = layer.getContext("2d");
  if (id === 2) {
    // Extend both long locks behind the rotating cut at the jaw.
    b.drawImage(img, 61, 113, 66, 80, 61, 113, 66, 80);
    b.drawImage(img, 184, 113, 77, 80, 184, 113, 77, 80);
  }
  b.save();
  b.clip(body, "evenodd");
  b.drawImage(img, 0, 0);
  b.restore();
  b.globalCompositeOperation = "source-atop";
  b.drawImage(cloth, 0, 0, 312, 312);
  return (canvas, m, blink) => {
    const c = canvas.getContext("2d"),
      scale = canvas.width / 312;
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.clearRect(0, 0, 312, 312);
    c.save();
    // Reserve room for the crown and hair tips when the chest lifts.
    c.translate(156, 312);
    c.scale(0.948, 0.948);
    c.translate(-156, -312);
    // Keep the waist anchored. Roll the shoulders and cover the bottom
    // corners with the continuation of the sleeve fabric.
    c.translate(x + m.x * 0.4, 312);
    c.rotate(m.roll * rad);
    c.transform(1, 0, (-m.x * 0.6) / 150, 1, 0, 0);
    c.scale(1 + m.lean * 0.5, 1 - m.shoulder / 145);
    c.translate(-x, -312);
    c.drawImage(layer, 0, 0);
    c.drawImage(layer, 0, 308, 312, 4, 0, 311, 312, 22);
    // Neck and shaded underside of the jaw span the two moving parts.
    c.fillStyle = skin;
    c.beginPath();
    c.ellipse(x, 168, id === 1 ? 33 : 21, 23, 0, 0, Math.PI * 2);
    c.fill();
    c.save();
    // Distribute the dip between the neck joint and the head. Allow
    // enough space above the hair when the shoulders lift.
    const neck = Math.min(9, Math.max(-4, m.y * 0.55));
    c.translate(0, neck + (id === 1 ? 6 : 4));
    const pitch = 1 - Math.max(0, m.y) * 0.003;
    c.translate(x, 178);
    c.scale(1, pitch);
    c.translate(-x, -178);
    rotate(c, x, 178, m.angle);

    c.translate(x, 168);
    c.scale(1 + m.lean, Math.min(1 + m.lean, 1.025 + m.shoulder / 160));
    c.translate(-x, -168);
    c.save();
    if (id === 1) {
      shape(
        c,
        "M107 6Q132 -9 151 -4Q178 -14 199 4L172 10Z",
        "#743c34",
        "#462329",
        1.25,
      );
      shape(c, "M140 2Q174 -9 186 1Q177 -3 158 4Z", "#a15f4e");
    }
    c.clip(head);
    c.drawImage(img, 0, 0);
    face(c, img, a, m, blink);
    c.restore();
    c.save();
    rotate(c, ...a.pivot, m.hair - m.angle * 0.27);
    c.clip(lock);
    c.drawImage(img, 0, 0);
    c.restore();
    c.restore();
    arm(c, m, rank);
    c.restore();
  };
}
