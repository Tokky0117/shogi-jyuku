import { unzipSync } from "fflate";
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
  if (extras[id]) return lookupCustom(position, id, sfen);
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

export const downloads = {
  standard: {
    path: "v4.73_book/standard_book.zip",
    sha256: "9eb11fa7495fddd5c24522ec40faac7896a92a4ba274a8baf1f951f318e54575",
  },
  large: {
    path: "v4.73_book/yaneura_book1_V101.zip",
    sha256: "9c3a72777326ce6172d02dcd9fcba0d69be629f758f5da3b6f275cee5c826996",
  },
  true: {
    path: "v4.73_book/yaneura_book3.zip",
    sha256: "b613e1b59801f5e8f43096cb2498d30360464932365ee4d34346b63c8698e0e0",
  },
  100: {
    path: "BOOK-100T-Shock/100T-shock-book.zip",
    sha256: "405ae4bb7d3c721005ced66a4afb3696403414bce4b84b2d6f2514f88374f220",
  },
  700: {
    path: "BOOK-700T-Shock/700T-shock-book.zip",
    sha256: "0d14943c5e960fad35d554bea6700edcbd929e9cdb5fa048dc6c472a89cb90c3",
  },
};
export const extras = {
  standard: "標準定跡",
  large: "やねうら大定跡",
  true: "真やねうら定跡",
  100: "100テラショック",
  700: "700テラショック",
  book2: "超やねうら定跡",
  book4: "極やねうら定跡",
};
const userCache = "jyuku-imports-v1";
export async function imported() {
  const cache = await caches.open(userCache);
  const ids = [];
  for (const id of Object.keys(extras)) {
    if (await cache.match(id + ".db")) ids.push(id);
  }
  return ids;
}
export async function importFile(id, file) {
  let db = file;
  if (/\.zip$/i.test(file.name)) {
    const expected = downloads[id];
    if (!expected) throw Error("この定跡は展開済みの .db を選択してください。");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    const digest = Array.from(hash, (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("");
    if (digest !== expected.sha256)
      throw Error(
        "定跡の種類と公式ZIPが一致しません。登録先を確認してください。",
      );
    const files = unzipSync(bytes, {
      filter: (entry) => entry.name.endsWith(".db"),
    });
    db = new Blob([Object.values(files)[0]]);
  }
  const head = await db.slice(0, 4096).text();
  if (!/^sfen [^ ]+ [bw] [^ ]+ \d+/m.test(head))
    throw Error("やねうら王形式の .db を選択してください。");
  const cache = await caches.open(userCache);
  await cache.put(id + ".db", new Response(db));
}
// Scan incrementally to keep large user-supplied books out of the JS heap.
async function lookupCustom(position, id, sfen) {
  const cache = await caches.open(userCache);
  const result = await cache.match(id + ".db");
  if (!result) throw Error("未登録の定跡");
  const reader = result.body.getReader();
  const decoder = new TextDecoder();
  let carry = "",
    found = false;
  const started = performance.now();
  try {
    while (performance.now() - started < 1400) {
      const { value, done } = await reader.read();
      const lines = (carry + decoder.decode(value, { stream: !done })).split(
        /\r?\n/,
      );
      if (!done) carry = lines.pop();
      for (const line of lines) {
        if (line.startsWith("sfen ")) {
          if (found) return [];
          found = line.startsWith("sfen " + sfen + " ");
        } else if (found) {
          const usi = line.split(" ")[0];
          if (!/^(?:[1-9][a-i]|[PLNSGBR]\*)[1-9][a-i]\+?$/.test(usi)) continue;
          const move = position.createMoveByUSI(usi);
          if (move && position.isValidMove(move)) return [usi];
        }
      }
      if (done) return [];
    }
    throw Error("定跡の検索時間超過");
  } finally {
    await reader.cancel();
  }
}
