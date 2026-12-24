const db = new Promise((resolve, reject) => {
  const request = indexedDB.open("shogi-jyuku", 1);
  request.onupgradeneeded = () =>
    request.result.createObjectStore("history", { keyPath: "id" });
  request.onerror = () => reject(request.error);
  request.onsuccess = () => resolve(request.result);
});
const key = "jyuku:playing";
export const restore = () => JSON.parse(localStorage.getItem(key) || "null");
export function snapshot(game) {
  localStorage.setItem(key, JSON.stringify(game));
}
export async function archive(game) {
  const database = await db;
  await new Promise((resolve, reject) => {
    const tx = database.transaction("history", "readwrite");
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error);
    tx.objectStore("history").put(game);
  });
  if (restore()?.id === game.id) localStorage.removeItem(key);
}
export async function list() {
  const database = await db;
  return new Promise((resolve, reject) => {
    const request = database
      .transaction("history")
      .objectStore("history")
      .getAll();
    request.onerror = () => reject(request.error);
    request.onsuccess = () =>
      resolve(request.result.sort((a, b) => b.finished - a.finished));
  });
}
