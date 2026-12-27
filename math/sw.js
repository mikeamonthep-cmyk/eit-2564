const V='mathapp-2557ff00bd',F={"index.html": "5b6e8ed948c8d725d8321fc86c33d0791b26b61910311c5ce03b448637a146e2", "book.bin": "2060ffb58871b2fbd6d996588061c75518e84bdbad29584ab180ad4993b36ba9", "manifest.webmanifest": "c8c49aa129094320f5d6ae41938ec5fa69ab928e105c28c663fba5863515c97c", "icon-180.png": "d887ce2e2a0573423bcf6589b5e5f942ef216bc5340cd2a3ec3c9d3cda0fe27e", "icon-192.png": "7246e2b07d9351dce6d99386549d12e137290c54a5074ee1ce29363ab01041a5", "icon-512.png": "1ad799b53e732a4c9fdb8553053277d203a3e761a392ba82267eaadcc1400e0f"};
// every file is checked against its sum: a half-updated server can never leave a mixed copy on the phone
const get=async(c,f)=>{const r=await fetch(f+'?'+F[f].slice(0,12),{cache:'reload'}),b=await r.arrayBuffer();
  const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');if(!r.ok||h!==F[f])throw Error('old '+f);
  const o=()=>new Response(b,{headers:{'content-type':r.headers.get('content-type')||''}});await c.put(f,o());if(f==='index.html')await c.put('./',o())};
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(Object.keys(F).map(f=>get(c,f)))).then(async()=>{if(!await caches.has('flow-mathapp')){await caches.open('flow-mathapp');await skipWaiting()}})));
// a new version waits until the person taps update, or closes the app (the first install takes over at once)
addEventListener('message',e=>{if(e.data==='go')skipWaiting()});
// a tap on a notice brings the open app to the front, or opens it
addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const c=L.find(x=>x.url.startsWith(registration.scope));return c?c.focus():clients.openWindow('./')}))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mathapp-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// saved copy first; fonts are kept the first time they load, also across versions
addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(Promise.all([V,'font-mathapp'].map(n=>caches.open(n).then(c=>c.match(e.request,{ignoreSearch:e.request.mode==='navigate'})))).then(r=>r.find(Boolean)).then(h=>h||fetch(e.request).then(r=>{if(/fonts\.(googleapis|gstatic)\.com/.test(e.request.url)){const c=r.clone();e.waitUntil(caches.open('font-mathapp').then(x=>x.put(e.request,c)))}return r})))});
