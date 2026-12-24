const version = "jyuku-21f83ab13afc1907";
const books = "jyuku-books-v2";
const core = [
  "./",
  "index.html",
  "gallery.html",
  "gallery.js",
  "vrm-demo.js",
  "vrm/motions.json",
  "vrm/credits.html",
  "vrm/three-license.txt",
  "vrm/three-vrm-license.txt",
  "vrm/cmu-license.txt",
  "style.css",
  "main.js",
  "icon.svg",
  "opponents1.webp",
  "opponents2.webp",
  "room.webp",
  "icon-192.png",
  "icon-512.png",
  "manifest.webmanifest",
  "engine.js",
  "yaneuraou.mini.js",
  "yaneuraou.mini.wasm",
  "nn.bin",
  "progress.bin",
  "credits.html",
  "model.txt",
  "peta.txt",

  "gpl.txt",
  "tsshogi.txt",
];
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches
      .open(version)
      .then((cache) =>
        cache.addAll(
          core.map(
            (path) =>
              new Request(new URL(path, self.registration.scope), {
                cache: "reload",
              }),
          ),
        ),
      ),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (
          key.startsWith("jyuku-") &&
          key !== version &&
          key !== books &&
          key !== "jyuku-vrm-model-v1" &&
          key !== "jyuku-imports-v1"
        )
          await caches.delete(key);
      await clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (
    !url.href.startsWith(self.registration.scope) ||
    event.request.method !== "GET"
  )
    return;
  event.respondWith(
    (async () => {
      const isBook = url.pathname.includes(".book.");
      const cache = await caches.open(isBook ? books : version);
      const cached = await cache.match(event.request, { ignoreSearch: true });
      if (cached) return cached;
      const response = await fetch(event.request);
      if (response.ok && isBook)
        await cache.put(event.request, response.clone());
      return response;
    })(),
  );
});
