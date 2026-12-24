import { Position } from "tsshogi";

export const strategies = {
  yagura: "矢倉",
  kakugawari: "角換わり",
  aigakari: "相掛かり",
  yokofu: "横歩取り",
  fourth: "四間飛車",
  third: "三間飛車",
  central: "中飛車",
  opposite: "向かい飛車",
  surprise: "鬼殺し",
};

// Joint lines include the opponent's replies. Match by position, not move number.
const lines = {
  yagura: [
    "7g7f 8c8d 6i7h 3c3d 7i6h 4a3b 6g6f 7a6b 5g5f 5c5d 6h7g 6a5b 2g2f 4c4d 3i4h",
    "7g7f 3c3d 6g6f 8c8d 7i6h 4a3b 6i7h 7a6b",
    "2g2f 3c3d 7g7f 4c4d 2f2e 2b3c 3i4h 3a2b 5g5f 4a3b",
  ],
  kakugawari: [
    "2g2f 8c8d 2f2e 8d8e 7g7f 4a3b 8h7g 3c3d 7i6h 2b7g+ 6h7g 3a2b 6i7h 2b3c",
    "2g2f 3c3d 7g7f 8c8d 2f2e 8d8e 8h7g 4a3b 7i6h 2b7g+ 6h7g",
    "7g7f 8c8d 2g2f 3c3d 2f2e 8d8e 8h7g 4a3b 7i6h 2b7g+ 6h7g",
    "7g7f 3c3d 2g2f 8c8d 2f2e 8d8e 8h7g 4a3b",
  ],
  aigakari: [
    "2g2f 8c8d 2f2e 8d8e 6i7h 4a3b 3i3h 7a7b 9g9f 9c9d 2e2d 2c2d 2h2d P*2c 2d2f",
    "2g2f 8c8d 6i7h 4a3b 2f2e 8d8e 3i3h",
    "2g2f 8c8d 2f2e 4a3b 6i7h 8d8e 3i3h",
    "7g7f 8c8d 2g2f 8d8e 6i7h 4a3b",
  ],
  yokofu: [
    "7g7f 3c3d 2g2f 8c8d 2f2e 8d8e 6i7h 4a3b 2e2d 2c2d 2h2d 8e8f 8g8f 8b8f 2d3d 2b3c",
    "2g2f 3c3d 7g7f 8c8d 2f2e 8d8e 6i7h 4a3b",
    "2g2f 8c8d 2f2e 8d8e 7g7f 3c3d 6i7h 4a3b",
    "7g7f 8c8d 2g2f 3c3d 2f2e 8d8e 6i7h 4a3b",
  ],
};
const replies = [
  "3c3d 8c8d 8d8e 7a6b 5c5d 5a4b 4b3b",
  "8c8d 8d8e 3c3d 7a6b 5c5d 5a4b 4b3b",
  "8c8d 3c3d 8d8e 7a6b 5c5d 5a4b 4b3b",
  "3c3d 8c8d 7a6b 5a4b 5c5d 4b3b 2b3c",
  "3c3d 4c4d 3a4b 4b4c 8b4b 5a6b 6b7b",
  "3c3d 8c8d 5a4b 4b3b 7a6b 5c5d 2b3c",
];
function rotate(move) {
  return move.replace(/[1-9a-i]/g, (c) =>
    c <= "9"
      ? String(10 - Number(c))
      : String.fromCharCode(202 - c.charCodeAt(0)),
  );
}
for (const [id, rook] of Object.entries({
  fourth: "6",
  third: "7",
  central: "5",
  opposite: "8",
})) {
  lines[id] = [];
  for (const response of replies) {
    const ours = ("7g7f 6g6f 8h7g 2h" + rook + "h 5i4h 4h3h 3h2h").split(" ");
    const theirs = response.split(" ");
    lines[id].push(ours.flatMap((m, i) => [m, theirs[i]]).join(" "));
    lines[id].push(
      ours.flatMap((m, i) => [rotate(theirs[i]), rotate(m)]).join(" "),
    );
  }
}
const traps = [
  "7g7f 3c3d 8i7g 8c8d 7g6e 8d8e 7f7e 8e8f 7e7d",
  "7g7f 8c8d 8i7g 3c3d 7g6e 8d8e 7f7e",
  "7g7f 8c8d 8i7g 8d8e 7g6e",
];
lines.surprise = [...traps];
for (const start of ["7g7f", "2g2f"]) {
  const reply = start === "7g7f" ? "2g2f" : "7g7f";
  for (const third of ["2f2e", "6i7h", "4i5h"])
    lines.surprise.push(
      [start, "3c3d", reply, "2a3c", third, "3c4e"].join(" "),
    );
}

const tables = new Map();
export function strategyMove(id, sfen) {
  if (!lines[id]) return;
  if (!tables.has(id)) {
    const table = new Map();
    for (const line of lines[id]) {
      const p = new Position();
      for (const usi of line.split(" ")) {
        const key = p.sfen;
        const move = p.createMoveByUSI(usi);
        if (!move || !p.doMove(move)) throw Error(id + " " + usi + " " + key);
        if (!table.has(key)) table.set(key, usi);
      }
    }
    tables.set(id, table);
  }
  return tables.get(id).get(sfen);
}
