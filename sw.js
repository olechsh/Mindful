/* Bump VERSION whenever the app shell changes. Firebase API data is never cached. */
const VERSION='mindful-shell-v3';
const SHELL=['./','./index.html','./manifest.json','./icon.svg','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(VERSION).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mindful-shell-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET')return;
  // Cache only static Firebase SDK modules; never cache Auth/Firestore/Storage API responses.
  if(url.origin==='https://www.gstatic.com'&&url.pathname.startsWith('/firebasejs/10.14.1/')){
    event.respondWith(caches.open(VERSION).then(async cache=>{const hit=await cache.match(req);if(hit)return hit;const response=await fetch(req);if(response.ok)await cache.put(req,response.clone());return response}));return;
  }
  if(url.origin!==self.location.origin)return;
  if(req.mode==='navigate'){event.respondWith(fetch(req).then(async response=>{if(response.ok){const cache=await caches.open(VERSION);await cache.put('./index.html',response.clone())}return response}).catch(()=>caches.match('./index.html')));return}
  if(SHELL.some(path=>new URL(path,self.registration.scope).href===url.href))event.respondWith(caches.match(req).then(hit=>hit||fetch(req)));
});
