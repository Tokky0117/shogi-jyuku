// Only the character-management scope and its own caches.
const prefix="shogi-character-studio:"+self.registration.scope+":";
const cacheName=prefix+"29f6636334f74426";
const files=["./","index.html","studio.css","studio.js","settings.js","manifest.webmanifest","icon.svg","defaults.js","opponents1.webp","opponents2.webp","illustrations/hayato.webp","illustrations/ayumi.webp","illustrations/kaien.webp","illustrations/kohaku.webp","illustrations/tenryu.webp","illustrations/shizuru.webp","illustrations/ginji.webp","illustrations/kirika.webp","illustrations/ryoku.webp","illustrations/miyabi.webp","illustrations/genbu.webp","illustrations/sakuya.webp","illustrations/jin.webp","illustrations/houran.webp","illustrations/tetsuzan.webp","illustrations/meirin.webp","illustrations/zangetsu.webp","illustrations/renge.webp","illustrations/asura.webp","illustrations/shiki.webp","icon-192.png","icon-512.png"];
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
