const V='meterapp-0483dbe4a9',F={"index.html": "84b877c34f4c38827a26c533bc1a7700d7a5753c2229538be66aaa5a73a91019", "book.bin": "3ed235b55093dda0deb1b52e1dfa49ab008a3674f1a00a617086404648decb3b", "manifest.webmanifest": "918de82d1abe279f09235859e1eb838e1599b94ff2211bc8a23a54ca50a240cc", "icon-180.png": "abfcb62f22ca460aa2bcd4a199dce54db85ebb7a6ed86475095771bc946e4b29", "icon-192.png": "4a4d2d5357851670888757ca4cc42a0a04911e2a3d7befa16723afaa307bca5e", "icon-512.png": "7adabb6e455901d88ff978aadb56380ec5f72578541a8ff10628401391fa69b4"};
// every file is checked against its sum: a half-updated server can never leave a mixed copy on the phone
const get=async(c,f)=>{const r=await fetch(f+'?'+F[f].slice(0,12),{cache:'reload'}),b=await r.arrayBuffer();
  const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');if(!r.ok||h!==F[f])throw Error('old '+f);
  const o=()=>new Response(b,{headers:{'content-type':r.headers.get('content-type')||''}});await c.put(f,o());if(f==='index.html')await c.put('./',o())};
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(Object.keys(F).map(f=>get(c,f)))).then(async()=>{if(!await caches.has('flow-meterapp')){await caches.open('flow-meterapp');await skipWaiting()}})));
// a new version waits until the person taps update, or closes the app (the first install takes over at once)
addEventListener('message',e=>{if(e.data==='go')skipWaiting()});
// a tap on a notice brings the open app to the front, or opens it
addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const c=L.find(x=>x.url.startsWith(registration.scope));return c?c.focus():clients.openWindow('./')}))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('meterapp-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// saved copy first; fonts are kept the first time they load, also across versions
addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(Promise.all([V,'font-meterapp'].map(n=>caches.open(n).then(c=>c.match(e.request,{ignoreSearch:e.request.mode==='navigate'})))).then(r=>r.find(Boolean)).then(h=>h||fetch(e.request).then(r=>{if(/fonts\.(googleapis|gstatic)\.com/.test(e.request.url)){const c=r.clone();e.waitUntil(caches.open('font-meterapp').then(x=>x.put(e.request,c)))}return r})))});
