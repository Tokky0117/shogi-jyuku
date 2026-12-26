const version = "jyuku-2af8f89b2fe0afd0";
const books = "jyuku-books-v3";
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
  "mt.js",
  "mt.wasm",
  "mt.worker.js",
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
      const isBook = url.pathname.includes("peta3.book.");
      const cache = await caches.open(isBook ? books : version);
      const cached = await cache.match(event.request, { ignoreSearch: true });
      const response = cached || await fetch(event.request);
      if (!cached && response.ok && isBook)
        await cache.put(event.request, response.clone()).catch(() => {});
      // GitHub Pages cannot supply isolation headers. Set these on documents
      // and worker entry points, including nested pthread workers.
      if (["document", "worker", "sharedworker"].includes(event.request.destination) ||
          url.pathname.endsWith(".js") || event.request.mode === "navigate") {
        const headers = new Headers(response.headers);
        headers.set("Cross-Origin-Opener-Policy", "same-origin");
        headers.set("Cross-Origin-Embedder-Policy", "require-corp");
        return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
      }
      return response;
    })(),
  );
});
