import { strategies } from "./strategies.js";

export const rivals = [
  ["澪", "振り飛車バランス派", "fourth"],
  ["隼", "居飛車急戦派", "yokofu"],
  ["雪", "振り飛車持久戦派", "opposite"],
  ["律", "居飛車バランス派", "kakugawari"],
  ["茜", "振り飛車急戦派", "third"],
  ["宗玄", "居飛車持久戦派", "yagura"],
  ["紫乃", "奇襲型", "surprise"],
  ["悠", "オールラウンダー", null],
];

export function opening(id) {
  const choices = Object.keys(strategies).filter((k) => k !== "surprise");
  return rivals[id][2] || choices[Math.floor(Math.random() * choices.length)];
}
// The costume is a separate layer so the face can move with each expression.
// Nine woven lapels, sleeve silhouettes and fastenings share the same artwork.
export const fabrics = [
  "#705852",
  "#405c54",
  "#3e5678",
  "#284843",
  "#5a3757",
  "#913b30",
  "#283556",
  "#252532",
  "#302337",
];
export const seams = [
  "#c7afa0",
  "#a3cabf",
  "#c3d7e3",
  "#c19750",
  "#e9ca95",
  "#edbb62",
  "#c3d2eb",
  "#ebce89",
  "#f1c65d",
];
export function haori(id, n) {
  const x = [53, 51, 50, 51, 52, 49, 50, 51][id];
  const dx = n % 3,
    length = 13 + dx * 2 + Math.floor(n / 3) * 2;
  const gold = seams[n],
    cloth = fabrics[n];
  const sides = [0, 1]
    .map((mirror) => {
      const edge = length - 6;
      return (
        '<g transform="translate(' +
        x +
        " 0) scale(" +
        (mirror ? -1 : 1) +
        ' 1)">' +
        '<path fill="' +
        cloth +
        '" stroke="#211f28" stroke-width=".45" d="M-16 68 Q-20 71 -34 76 Q-42 79 -47 101 H-' +
        edge +
        ' L-13 84Z"/>' +
        '<path d="M-16 69 Q-19 82 -' +
        length +
        ' 101" fill="none" stroke="' +
        gold +
        '" stroke-width="' +
        (1 + dx * 0.4) +
        '"/>' +
        (n > 2
          ? '<path d="M-20 72 Q-23 86 -' +
            (length + 4) +
            ' 101" fill="none" stroke="' +
            gold +
            '" stroke-width=".55"/>'
          : "") +
        (n > 4
          ? '<path d="M-44 96 L-33 85 -22 96 -33 107 Z M-41 96 L-33 88 -25 96 -33 104 Z" fill="none" stroke="' +
            gold +
            '" stroke-width=".65"/>'
          : "") +
        (dx === 2
          ? '<circle cx="-31" cy="83" r="2.6" fill="' + gold + '"/>'
          : "") +
        "</g>"
      );
    })
    .join("");
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true">' +
    sides +
    '<path d="M' +
    (x - 17) +
    " 88 Q" +
    x +
    " 96 " +
    (x + 17) +
    ' 88" stroke="' +
    gold +
    '" fill="none" stroke-width="1.25"/>' +
    '<circle cx="' +
    x +
    '" cy="92" r="' +
    (1.5 + n / 5) +
    '" fill="' +
    gold +
    '"/></svg>'
  );
}
export function dress(target, id, rank) {
  if (!rivals[id]) {
    target.replaceChildren();
    return;
  }
  const portrait = document.createElement("div");
  portrait.className = "actor sheet" + (id < 4 ? 1 : 2);
  portrait.style.setProperty("--col", ((id % 4) * 100) / 3 + "%");
  portrait.setAttribute("aria-hidden", "true");
  portrait.innerHTML = haori(id, rank);
  target.replaceChildren(portrait);
  parts(id)
    .then(({ mask: src }) => {
      portrait.style.setProperty("--mask", "url(" + src + ")");
    })
    .catch(() => masks.delete(id));
}
// Composite only this player's four frames. A boundary flood fill keeps the
// white in eyes, sleeves and highlights; it runs just once per opponent.
const masks = new Map();
export function parts(id) {
  if (!masks.has(id)) masks.set(id, silhouette(id));
  return masks.get(id);
}
async function silhouette(id) {
  const sprite = new Image();
  sprite.src = "opponents" + (id < 4 ? 1 : 2) + ".webp";
  await sprite.decode();
  const canvas = document.createElement("canvas"),
    w = (canvas.width = 312);
  canvas.height = w * 4;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const size = sprite.naturalWidth / 4;
  for (let y = 0; y < 4; y++) {
    ctx.drawImage(
      sprite,
      size * (id % 4) + 1,
      size * y + 1,
      size - 2,
      size - 2,
      0,
      y * w,
      w,
      w,
    );
    const img = ctx.getImageData(0, y * w, w, w),
      data = img.data;
    const queue = [];
    function visit(i) {
      const p = i * 4;
      if (
        data[p + 3] &&
        data[p] > 232 &&
        data[p + 1] > 226 &&
        data[p + 2] > 211
      ) {
        data[p + 3] = 0;
        queue.push(i);
      }
    }
    for (let k = 0; k < w; k++) {
      visit(k);
      visit(w * k);
      visit(w * k + w - 1);
    }
    while (queue.length) {
      const i = queue.pop();
      if (i % w) visit(i - 1);
      if ((i + 1) % w) visit(i + 1);
      if (i >= w) visit(i - w);
      if (i < w * w - w) visit(i + w);
    }

    ctx.putImageData(img, 0, y * w);
  }
  const mask = document.createElement("canvas");
  mask.width = w;
  mask.height = w * 4;
  const alpha = mask.getContext("2d");
  alpha.drawImage(canvas, 0, 0);
  alpha.globalCompositeOperation = "source-in";
  alpha.fillStyle = "white";
  alpha.fillRect(0, 0, w, w * 4);
  return { canvas, mask: mask.toDataURL() };
}
