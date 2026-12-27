// Only the character-management scope and its own caches.
const prefix="shogi-character-studio:"+self.registration.scope+":";
const cacheName=prefix+"827f0bc0f4f76abd";
const files=["./","index.html","studio.css","studio.js","settings.js","manifest.webmanifest","icon.svg","defaults.js","opponents1.webp","opponents2.webp","icon-192.png","icon-512.png"];
const urls=new Set(files.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener("install",event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(files.map(path=>new Request(new URL(path,self.registration.scope),{cache:"reload"})));
  await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
  const url=new URL(event.request.url);url.hash="";
  if(event.request.method!=="GET"||!urls.has(url.href))return;
  event.respondWith((async()=>{const cache=await caches.open(cacheName);return await cache.match(url.href)||fetch(event.request);})());
});
