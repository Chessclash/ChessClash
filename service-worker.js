/* Chess Clash PWA - cache the local game shell, never intercept live PeerJS/Firebase traffic. */
const VERSION='chess-clash-shell-v73-play-options-20261220';
// The Firebase configuration changes independently of app releases. Never cache it:
// a stale null config otherwise disables online features after the owner sets Firebase up.
const APP_FILES=['./','./index.html','./manifest.webmanifest','./menu-ui.css','./menu-ui.js','./training-extras.js','./mastery-tools.js','./advanced-review.js','./match-extras.js?v=67','./TwemojiCountryFlags.woff2','./language-ui.js?v=62','./icon-192.png','./icon-512.png','./social-extras.js?v=1','./player-studio.js?v=1','./arena-3d.js?v=1','./experience-2.js?v=1','./championship.js?v=71','./play-options.js?v=73'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(VERSION).then(cache=>cache.addAll(APP_FILES.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting()));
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
 // Always request the newest configuration and never write it to CacheStorage.
 // Offline, keep the game's local modes usable via its optional null-config fallback.
 const configUrl=new URL('./firebase-config.js',self.registration.scope);
 if(url.pathname===configUrl.pathname){
  event.respondWith(fetch(request,{cache:'no-store'}).catch(()=>new Response('window.CHESS_CLASH_FIREBASE_CONFIG = null;',{
   headers:{'Content-Type':'application/javascript; charset=utf-8','Cache-Control':'no-store'}
  })));
  return;
 }
 if(request.mode==='navigate'){
  event.respondWith(fetch(request,{cache:'no-store'}).then(response=>{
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

// Show remote push while Chess Clash is in the background. Server sends data-only FCM messages.
self.addEventListener('push',event=>{
 let data={};
 try{data=event.data?.json()||{};}catch{}
 const raw=data.data||data;
 const title=String(raw.title||'Chess Clash ♟️').slice(0,60);
 const body=String(raw.body||'Du hast eine neue Einladung.').slice(0,170);
 event.waitUntil(self.registration.showNotification(title,{body,tag:'chess-clash-social',icon:'./icon-192.png',badge:'./icon-192.png',data:{url:'./index.html'}}));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(clients=>{
  const existing=clients.find(c=>c.url.includes('index.html'));
  if(existing)return existing.focus();
  return self.clients.openWindow('./index.html');
 }));
});
