import { normalize, pack, unpack, summary } from "./codec.js";
const key = "jyuku:playing";
export const restore = () =>
  normalize(JSON.parse(localStorage.getItem(key) || "null"));
export function discard(id) {
  if (restore()?.id === id) localStorage.removeItem(key);
}
export function snapshot(game) {
  localStorage.setItem(key, JSON.stringify(game));
}

let connection;
function open() {
  if (connection) return connection;
  const pending = new Promise((resolve, reject) => {
    const request = indexedDB.open("shogi-jyuku", 4);
    request.onupgradeneeded = () => {
      const db = request.result;
      for (const name of ["history", "summary"])
        if (!db.objectStoreNames.contains(name))
          db.createObjectStore(name, { keyPath: "id" });
      const tx = request.transaction;
      const cursor = tx.objectStore("history").openCursor();
      cursor.onsuccess = () => {
        const row = cursor.result;
        if (!row) return;
        tx.objectStore("summary").put(summary(unpack(row.value)));
        row.continue();
      };
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      db.onclose = db.onversionchange = () => {
        if (connection === pending) connection = undefined;
        db.close();
      };
      resolve(db);
    };
  });
  return connection = pending;
}

// Queue dependent requests inside IDB callbacks. Resolve only after commit.
async function transaction(mode, work) {
  for (let attempt = 0; ; attempt++) {
    const pending = open();
    let db;
    try {
      db = await pending;
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(["history", "summary"], mode);
        let result;
        tx.oncomplete = () => resolve(result);
        tx.onabort = () => reject(tx.error || new Error("保存中断"));
        try {
          work(tx.objectStore("history"), tx.objectStore("summary"),
            (value) => { result = value; });
        } catch (error) {
          tx.abort();
          reject(error);
        }
      });
    } catch (error) {
      if (connection === pending) connection = undefined;
      db?.close();
      if (attempt || !["InvalidStateError", "UnknownError", "AbortError"].includes(error.name))
        throw error;
    }
  }
}

export async function archive(game, pendingOnly = false) {
  const data = pack(game), info = summary(game);
  await transaction("readwrite", (history, index) => {
    function write() {
      history.put(data);
      index.put(info);
    }
    if (!pendingOnly) return write();
    const exists = history.getKey(data.id);
    exists.onsuccess = () => {
      if (exists.result === undefined) write();
    };
  });
  try {
    if (restore()?.id === data.id) localStorage.removeItem(key);
  } catch { /* The committed game is safe even when localStorage is unavailable. */ }
}

export const loadGame = (id) => transaction("readonly", (history, _, done) => {
  const request = history.get(id);
  request.onsuccess = () => done(unpack(request.result));
});

export const list = () => transaction("readwrite", (history, index, done) => {
  const keys = history.getAllKeys(), rows = index.getAll();
  rows.onsuccess = () => {
    const byId = new Map(rows.result.map((row) => [row.id, row]));
    const games = [];
    let missing = 0;
    const finish = () => done(games.sort((a, b) => b.finished - a.finished));
    for (const id of keys.result) {
      const row = byId.get(id);
      if (row?.judgmentRevision === 5 && Array.isArray(row.marks) && Array.isArray(row.problems) && row.finished) games.push(row);
      else {
        missing++;
        const request = history.get(id);
        request.onsuccess = () => {
          const info = summary(unpack(request.result));
          index.put(info);
          games.push(info);
          if (!--missing) finish();
        };
      }
    }
    if (!missing) finish();
  };
});

export const backup = () => transaction("readonly", (history, _, done) => {
  const request = history.getAll();
  request.onsuccess = () => done({
    format: "shogi-jyuku-1", games: request.result.map(unpack),
  });
});

export function mergeGames(games) {
  const rows = games.map((g) => [pack(g), summary(g)]);
  return transaction("readwrite", (history, index, done) => {
    const keys = history.getAllKeys();
    keys.onsuccess = () => {
      const ids = new Set(keys.result);
      let count = 0;
      for (const [game, info] of rows) {
        if (ids.has(game.id)) continue;
        history.add(game);
        index.put(info);
        ids.add(game.id);
        count++;
      }
      done(count);
    };
  });
}
