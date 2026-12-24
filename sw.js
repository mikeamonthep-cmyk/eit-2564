const V='eit64-2783867479',F={"index.html": "63b6ac23ad354f5d2b92f8239ca678a27e398aad2b1298a7b386b286bd0a7129", "book.bin": "61cb38bda29760b0146c72c30f5fa9d8b2e08aa087a732e80af5ebe75dad45c3", "manifest.webmanifest": "1393ae5576d289ca7b504ce64fb59aed9876cd1a5627827fda996eee41102087", "icon-180.png": "96fd21961bd0a67c6039252301b1a4d9831939c9c5f7790104fc45eb77a3a855", "icon-192.png": "b8b945abab255bf3a3f5d41a0d09d693de173de5e22f3edee6a744bbbc1d3282", "icon-512.png": "c6ba939e689cd631beebbe6e62c7dea1f50c9f33cdb00768a1e48599c53a9da1"};
// every file is checked against its sum: a half-updated server can never leave a mixed copy on the phone
const get=async(c,f)=>{const r=await fetch(f+'?'+F[f].slice(0,12),{cache:'reload'}),b=await r.arrayBuffer();
  const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');if(!r.ok||h!==F[f])throw Error('old '+f);
  const o=()=>new Response(b,{headers:{'content-type':r.headers.get('content-type')||''}});await c.put(f,o());if(f==='index.html')await c.put('./',o())};
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(Object.keys(F).map(f=>get(c,f)))).then(async()=>{if(!await caches.has('flow-eit64')){await caches.open('flow-eit64');await skipWaiting()}})));
// a new version waits until the person taps update, or closes the app (the first install takes over at once)
addEventListener('message',e=>{if(e.data==='go')skipWaiting()});
// a tap on a notice brings the open app to the front, or opens it
addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const c=L.find(x=>x.url.startsWith(registration.scope)&&!x.url.startsWith(registration.scope+'me-calc'));return c?c.focus():clients.openWindow('./')}))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('eit64-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// saved copy first; fonts are kept the first time they load, also across versions
// me-calc/ is another app with its own worker: never answer for it
addEventListener('fetch',e=>{if(e.request.method!=='GET'||e.request.url.startsWith(registration.scope+'me-calc'))return;e.respondWith(caches.match(e.request,{ignoreSearch:e.request.mode==='navigate'}).then(h=>h||fetch(e.request).then(r=>{if(/fonts\.(googleapis|gstatic)\.com/.test(e.request.url)){const c=r.clone();e.waitUntil(caches.open('font-eit64').then(x=>x.put(e.request,c)))}return r})))});
