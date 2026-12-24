export const books = {
  peta: "新ペタショック",
};
const square = (n) => String(Math.floor(n / 9) + 1) + "abcdefghi"[n % 9];
function decode(n) {
  const from = Math.floor((n % 8192) / 81);
  return (
    (from < 81 ? square(from) : "PLNSGBR"[from - 81] + "*") +
    square((n % 8192) % 81) +
    (n >= 8192 ? "+" : "")
  );
}
export async function lookup(position, id) {
  if (id === "none") return [];
  const sfen = position.sfen.split(" ").slice(0, 3).join(" ");

  const key = new DataView(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(sfen)),
  );
  const hash = key.getBigUint64(0);
  const res = await fetch(id + ".book." + (key.getUint8(0) >> 4));
  if (!res.ok) throw Error("定跡の取得失敗");
  const data = new DataView(await res.arrayBuffer());
  let left = 0,
    right = data.byteLength / 10;
  while (left < right) {
    const mid = (left + right) >> 1;
    if (data.getBigUint64(mid * 10) < hash) left = mid + 1;
    else right = mid;
  }
  const moves = [];
  for (
    let i = left * 10;
    i < data.byteLength && data.getBigUint64(i) === hash;
    i += 10
  ) {
    const usi = decode(data.getUint16(i + 8));
    const move = position.createMoveByUSI(usi);
    if (move && position.isValidMove(move)) moves.push(usi);
  }
  return moves;
}
export async function cacheBooks(report) {
  const paths = Object.keys(books).flatMap((id) =>
    Array.from({ length: 16 }, (_, i) => id + ".book." + i),
  );
  let n = 0;
  for (const path of paths) {
    const response = await fetch(path);
    if (!response.ok) throw Error(path);
    await response.arrayBuffer();
    report(Math.round((++n / paths.length) * 100));
  }
}
