import { normalize, pack, unpack, summary } from "./codec.js";
const key = "jyuku:playing";
export const restore = () =>
  normalize(JSON.parse(localStorage.getItem(key) || "null"));
export function snapshot(game) {
  localStorage.setItem(key, JSON.stringify(game));
}

const db = new Promise((resolve, reject) => {
  const request = indexedDB.open("shogi-jyuku", 3);
  request.onupgradeneeded = ({ oldVersion }) => {
    const database = request.result;
    const index =
      oldVersion >= 2
        ? request.transaction.objectStore("summary")
        : database.createObjectStore("summary", { keyPath: "id" });
    if (!oldVersion) database.createObjectStore("history", { keyPath: "id" });
    else {
      // Only build the new index. Leave the original records intact until saved.
      const cursor = request.transaction.objectStore("history").openCursor();
      cursor.onsuccess = () => {
        const row = cursor.result;
        if (!row) return;
        index.put(summary(unpack(row.value)));
        row.continue();
      };
    }
  };
  request.onerror = () => reject(request.error);
  request.onsuccess = () => {
    request.result.onversionchange = () => request.result.close();
    resolve(request.result);
  };
});
export async function archive(game) {
  const data = pack(game),
    info = summary(game);
  const database = await db;
  await new Promise((resolve, reject) => {
    const tx = database.transaction(["history", "summary"], "readwrite");
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error);
    tx.objectStore("history").put(data);
    tx.objectStore("summary").put(info);
  });
  if (restore()?.id === data.id) localStorage.removeItem(key);
}
async function read(store, id) {
  const database = await db;
  return new Promise((resolve, reject) => {
    const source = database.transaction(store).objectStore(store);
    const request = id === undefined ? source.getAll() : source.get(id);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}
export const loadGame = async (id) => unpack(await read("history", id));
export const list = async () =>
  (await read("summary")).sort((a, b) => b.finished - a.finished);
