// Advance pawns without relying on the book or waiting for the CPU.
module.exports = async function seedPosition(page, ply) {
  await page.evaluate((ply) => {
    const moves = "9g9f 9c9d 8g8f 8c8d 7g7f 7c7d 6g6f 6c6d 5g5f 5c5d 4g4f 4c4d 3g3f 3c3d 2g2f 2c2d 1g1f 1c1d 9f9e 1d1e 8f8e".split(" ");
    localStorage.setItem("jyuku:playing", JSON.stringify({
      id: crypto.randomUUID(), started: Date.now(), side: ply % 2 ? "white" : "black",
      level: 8, rival: 1, book: "yokofu", effects: true,
      moves: moves.slice(0, ply), marks: [], scores: {},
    }));
  }, ply);
};
