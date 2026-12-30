const V='eit64-4a5f914cee',F={"index.html": "e56f1ffc8747f5e1e301bca738cf496a27bc5cafae33ed0009d9885d1925a761", "book.bin": "f648cbf700511d7495f611f1c445f3922fa21b3d1b7c6ac66ef49081c36ee213", "manifest.webmanifest": "7307c165cbb216e37cefe2ed5f5961df40ebc57deca90f47a0ca30b7ef63422d", "icon-180.png": "96fd21961bd0a67c6039252301b1a4d9831939c9c5f7790104fc45eb77a3a855", "icon-192.png": "b8b945abab255bf3a3f5d41a0d09d693de173de5e22f3edee6a744bbbc1d3282", "icon-512.png": "c6ba939e689cd631beebbe6e62c7dea1f50c9f33cdb00768a1e48599c53a9da1", "photo.js": "8b39ddb69b70d12cea0a81176fe2b220eecbc1c4472f7f5088d66b73115d665f"};
// every file is checked against its sum: a half-updated server can never leave a mixed copy on the phone
const get=async(c,f)=>{const r=await fetch(f+'?'+F[f].slice(0,12),{cache:'reload'}),b=await r.arrayBuffer();
  const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');if(!r.ok||h!==F[f])throw Error('old '+f);
  const o=()=>new Response(b,{headers:{'content-type':r.headers.get('content-type')||''}});await c.put(f,o());if(f==='index.html')await c.put('./',o())};
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(Object.keys(F).map(f=>get(c,f)))).then(async()=>{if(!await caches.has('flow-eit64')){await caches.open('flow-eit64');await skipWaiting()}})));
// a new version waits until the person taps update, or closes the app (the first install takes over at once)
addEventListener('message',e=>{if(e.data==='go')skipWaiting()});
// a tap on a notice brings the open app to the front, or opens it
addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const c=L.find(x=>x.url.startsWith(registration.scope)&&!other(x.url));return c?c.focus():clients.openWindow('./index.html')}))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('eit64-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// saved copy first; fonts are kept the first time they load, also across versions
// every sub-folder (me-calc/ meter/ solar/ math/ ...) is another app with its own worker: never answer for it
const other=u=>u.startsWith(registration.scope)&&u.slice(registration.scope.length).split(/[?#]/)[0].includes('/');
addEventListener('fetch',e=>{if(e.request.method!=='GET'||other(e.request.url))return;e.respondWith(Promise.all([V,'font-eit64'].map(n=>caches.open(n).then(c=>c.match(e.request,{ignoreSearch:e.request.mode==='navigate'})))).then(r=>r.find(Boolean)).then(h=>h||fetch(e.request).then(r=>{if(/fonts\.(googleapis|gstatic)\.com/.test(e.request.url)){const c=r.clone();e.waitUntil(caches.open('font-eit64').then(x=>x.put(e.request,c)))}return r})))});
// ตรวจรุ่นใหม่เบื้องหลังเมื่อเครื่องอนุญาต (Chrome และ Edge ที่ติดตั้งแอป) แล้วขึ้นเลขบนไอคอน
addEventListener('periodicsync',e=>{if(e.tag==='ver')e.waitUntil((async()=>{if(registration.waiting)return;await registration.update();const w=registration.installing;if(w)await new Promise(k=>w.addEventListener('statechange',()=>w.state!=='installing'&&k()));if(!registration.waiting||Notification.permission!=='granted')return;
 const c=await caches.open('cnt-eit').then(x=>x.match('./cnt')).then(r=>r?r.text():0);await navigator.setAppBadge?.((+c||0)+1).catch(()=>{});await registration.showNotification('มีเวอร์ชันใหม่ให้อัปเดต',{body:'เปิดแอปแล้วกด อัปเดตล่าสุด',icon:'icon-192.png',tag:'eit-v',lang:'th'})})())});
