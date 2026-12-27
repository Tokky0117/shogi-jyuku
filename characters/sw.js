// Independent cache; never delete or intercept the match application's files.
const prefix = "shogi-character-studio:" + self.registration.scope + ":";
const cacheName = prefix + "e8797e1c77f6bdac";
const assets = ["./","index.html","preview.html","preview.js","studio.js","style.css","opponents1.webp","opponents2.webp","room.webp","studio.css","preview.css","manifest.webmanifest","icon.svg","icon-192.png","icon-512.png","tsshogi.txt"];
const urls = new Set(assets.map(path => new URL(path,self.registration.scope).href));
self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || !urls.has(event.request.url)) return;
  event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(event.request)) || fetch(event.request)));
});
