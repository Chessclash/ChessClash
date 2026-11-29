/* Chess Clash PWA - cache the local game shell, never intercept live PeerJS/Firebase traffic. */
const VERSION='chess-clash-shell-v2-profile-delete-2026-11-29';
const APP_FILES=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./firebase-config.js'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(VERSION).then(cache=>cache.addAll(APP_FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('chess-clash-shell-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
 const url=new URL(request.url);
 const sameFolder=new URL('./',self.registration.scope).pathname;
 if(!url.pathname.startsWith(sameFolder))return;
 if(request.mode==='navigate'){
  event.respondWith(fetch(request).then(response=>{
   if(response.ok){const copy=response.clone();caches.open(VERSION).then(cache=>cache.put(new URL('./index.html',self.registration.scope),copy));}
   return response;
  }).catch(async()=>await caches.match(new URL('./index.html',self.registration.scope))||Response.error()));
  return;
 }
 event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{
  if(response.ok&&/\.(?:png|webmanifest|js|css)$/.test(url.pathname)){
   caches.open(VERSION).then(cache=>cache.put(request,response.clone()));
  }
  return response;
 })));
});
