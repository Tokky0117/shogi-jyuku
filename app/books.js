import { decodeMove } from "./codec.js";

export const bookCache = "jyuku-books-v3";
export const partitions = 64;
const path = (n) => "peta3.book." + n;
const recent = new Map();
const pending = new Map();
const size = 23;

// The official book is normalized to Black to move, including hand pieces.
export function bookKey(sfen) {
  const [board, side, hand] = sfen.split(" ");
  if (side === "b") return [board, side, hand].join(" ");
  const swap = (s) =>
    s.replace(/[a-zA-Z]/g, (c) =>
      c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase(),
    );
  const rotated = board
    .match(/\+?[a-zA-Z]|[1-9/]/g)
    .reverse()
    .join("");
  const hands =
    hand === "-"
      ? "-"
      : swap(hand.match(/(?:\d+)?[a-z]/g)?.join("") || "") +
        swap(hand.match(/(?:\d+)?[A-Z]/g)?.join("") || "");
  return swap(rotated) + " b " + hands;
}

export function rotateMove(usi) {
  return usi.replace(
    /([1-9])([a-i])/g,
    (_, file, rank) =>
      String(10 - Number(file)) + String.fromCharCode(202 - rank.charCodeAt(0)),
  );
}

// One sorted row per position. Each move has a signed 24-bit score.
function rowOffset(data, hash) {
  if (data.byteLength % size) throw Error("定跡データの不整合");
  let lo = 0,
    hi = data.byteLength / size;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (data.getBigUint64(mid * size) < hash) lo = mid + 1;
    else hi = mid;
  }
  const at = lo * size;
  return at < data.byteLength && data.getBigUint64(at) === hash ? at : -1;
}

export function candidates(data, hash, position) {
  const at = rowOffset(data, hash);
  if (at < 0) return [];
  const rows = [];
  for (let i = at + 8; i < at + size; i += 5) {
    const code = data.getUint16(i);
    if (code === 65535) break;
    const raw = decodeMove(code);
    const usi = position.color === "white" ? rotateMove(raw) : raw;
    const m = position.createMoveByUSI(usi);
    if (!m || !position.isValidMove(m)) continue;
    const score = data.getInt8(i + 2) * 65536 + data.getUint16(i + 3);
    rows.push({ unit: "cp", score, pv: [usi], depth: 0 });
  }
  return rows;
}

async function read(n, signal) {
  const response = await fetch(path(n), { signal });
  if (!response.ok) throw Error("定跡の取得失敗");
  const data = new DataView(await response.arrayBuffer());
  if (!data.byteLength || data.byteLength % size)
    throw Error("定跡データの不整合");
  if (recent.size >= 4) recent.delete(recent.keys().next().value);
  recent.set(n, data);
  return data;
}

async function positionData(sfen, signal) {
  const key = new DataView(
    await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(bookKey(sfen)),
    ),
  );
  const n = key.getUint8(0) >> 2;
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  if (recent.has(n)) return { data: recent.get(n), hash: key.getBigUint64(0) };
  let entry = pending.get(n);
  if (!entry || entry.controller.signal.aborted) {
    const controller = new AbortController();
    entry = { controller, users: 0 };
    const timeout = setTimeout(() => controller.abort(), 4000);
    const current = entry;
    entry.promise = read(n, controller.signal).finally(() => {
      clearTimeout(timeout);
      if (pending.get(n) === current) pending.delete(n);
    });
    pending.set(n, entry);
  }
  entry.users++;
  let abort;
  try {
    const data = await (signal
      ? Promise.race([
          entry.promise,
          new Promise((_, reject) => {
            abort = () => reject(new DOMException("Aborted", "AbortError"));
            signal.addEventListener("abort", abort, { once: true });
            if (signal.aborted) abort();
          }),
        ])
      : entry.promise);
    return { data, hash: key.getBigUint64(0) };
  } finally {
    if (abort) signal.removeEventListener("abort", abort);
    if (--entry.users === 0 && pending.get(n) === entry)
      entry.controller.abort();
  }
}

// A book row can exist even if there is no usable candidate evaluation.
export async function hasBookPosition(sfen, signal) {
  const { data, hash } = await positionData(sfen, signal);
  return rowOffset(data, hash) >= 0;
}

export async function lookup(position, id = "peta", signal) {
  if (id === "none") return [];
  const sfen = position.sfen.split(" ").slice(0, 3).join(" ");
  const { data, hash } = await positionData(sfen, signal);
  if (position.sfen.split(" ").slice(0, 3).join(" ") !== sfen) return [];
  return candidates(data, hash, position);
}

export async function cacheBooks(report) {
  const cache = await caches.open(bookCache);
  for (let i = 0; i < partitions; i++) {
    const url = path(i);
    if (!(await cache.match(url))) {
      const response = await fetch(url);
      if (!response.ok) throw Error(url);
      if (!(await cache.match(url))) await cache.put(url, response);
    }
    report(Math.round(((i + 1) / partitions) * 100));
  }
}
