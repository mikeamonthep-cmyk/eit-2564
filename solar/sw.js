const V='solarapp-71f371fd53',F={"index.html": "5d55ae416f45b8b731aa20d7f38f4abd3a152396085dd5aece690d736c9c69c1", "book.bin": "e21e1c88f02a7523003d7facb89bc0da35918334584db634c3ad28913e1d4e0e", "manifest.webmanifest": "81978de4f81a6befa0a9b9f7aff662791c893290ad22568153cca0917d5548dc", "icon-180.png": "757fddf7d1dcb10a15507660e03419747298de10dfd6384d886f1de53406a855", "icon-192.png": "40ca6c799b2ef0c1ba0e725dd8754d1208465ee23d075825dde51960a3a26bd1", "icon-512.png": "032d06b1eac592b8543c776dae80a37ca74a0a5b7be6626f33db979015e127fc"};
// every file is checked against its sum: a half-updated server can never leave a mixed copy on the phone
const get=async(c,f)=>{const r=await fetch(f+'?'+F[f].slice(0,12),{cache:'reload'}),b=await r.arrayBuffer();
  const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');if(!r.ok||h!==F[f])throw Error('old '+f);
  const o=()=>new Response(b,{headers:{'content-type':r.headers.get('content-type')||''}});await c.put(f,o());if(f==='index.html')await c.put('./',o())};
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(Object.keys(F).map(f=>get(c,f)))).then(async()=>{if(!await caches.has('flow-solarapp')){await caches.open('flow-solarapp');await skipWaiting()}})));
// a new version waits until the person taps update, or closes the app (the first install takes over at once)
addEventListener('message',e=>{if(e.data==='go')skipWaiting()});
// a tap on a notice brings the open app to the front, or opens it
addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const c=L.find(x=>x.url.startsWith(registration.scope));return c?c.focus():clients.openWindow('./')}))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('solarapp-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// saved copy first; fonts are kept the first time they load, also across versions
addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(Promise.all([V,'font-solarapp'].map(n=>caches.open(n).then(c=>c.match(e.request,{ignoreSearch:e.request.mode==='navigate'})))).then(r=>r.find(Boolean)).then(h=>h||fetch(e.request).then(r=>{if(/fonts\.(googleapis|gstatic)\.com/.test(e.request.url)){const c=r.clone();e.waitUntil(caches.open('font-solarapp').then(x=>x.put(e.request,c)))}return r})))});
// ตรวจรุ่นใหม่เบื้องหลังเมื่อเครื่องอนุญาต (Chrome และ Edge ที่ติดตั้งแอป) แล้วขึ้นเลขบนไอคอน
addEventListener('periodicsync',e=>{if(e.tag==='ver')e.waitUntil((async()=>{if(registration.waiting)return;await registration.update();const w=registration.installing;if(w)await new Promise(k=>w.addEventListener('statechange',()=>w.state!=='installing'&&k()));if(!registration.waiting||Notification.permission!=='granted')return;
 const c=await caches.open('cnt-solar').then(x=>x.match('./cnt')).then(r=>r?r.text():0);await navigator.setAppBadge?.((+c||0)+1).catch(()=>{});await registration.showNotification('มีเวอร์ชันใหม่ให้อัปเดต',{body:'เปิดแอปแล้วกด อัปเดตล่าสุด',icon:'icon-192.png',tag:'solar-v',lang:'th'})})())});
