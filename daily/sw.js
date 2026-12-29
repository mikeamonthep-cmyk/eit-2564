const V='dailyapp-80ce8f9f07',F={"index.html": "cc8d66bfa2007175a2176d90222f0a9223478c30d2109256bc39cb2f4a31c729", "book.bin": "c361b7e17be6c304284f8002d4b1b39f6de884f12433678cfbdebd1d74b2734c", "manifest.webmanifest": "b48eac1f0a4685044cdf3e98fc07a06bca079fbd3a18396e838f3a313c1cdcd6", "icon-180.png": "3d1ab6ba16510a011a45e5b19ea71fa3cb1353126e557b510ab1bd57af6404cc", "icon-192.png": "f53b20e10a93ab8d1d473a4bc41f46b6f258d418321cc9754ea590a89ac2733f", "icon-512.png": "d656d6477a3988e72fcacdcbfc25dd8b16ca3b68e5b475bf403f9ef260746a01"};
// every file is checked against its sum: a half-updated server can never leave a mixed copy on the phone
const get=async(c,f)=>{const r=await fetch(f+'?'+F[f].slice(0,12),{cache:'reload'}),b=await r.arrayBuffer();
  const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');if(!r.ok||h!==F[f])throw Error('old '+f);
  const o=()=>new Response(b,{headers:{'content-type':r.headers.get('content-type')||''}});await c.put(f,o());if(f==='index.html')await c.put('./',o())};
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(Object.keys(F).map(f=>get(c,f)))).then(async()=>{if(!await caches.has('flow-dailyapp')){await caches.open('flow-dailyapp');await skipWaiting()}})));
// a new version waits until the person taps update, or closes the app (the first install takes over at once)
addEventListener('message',e=>{if(e.data==='go')skipWaiting()});
// a tap on a notice brings the open app to the front, or opens it
addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const c=L.find(x=>x.url.startsWith(registration.scope));return c?c.focus():clients.openWindow('./')}))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('dailyapp-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// saved copy first; fonts are kept the first time they load, also across versions
addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(Promise.all([V,'font-dailyapp'].map(n=>caches.open(n).then(c=>c.match(e.request,{ignoreSearch:e.request.mode==='navigate'})))).then(r=>r.find(Boolean)).then(h=>h||fetch(e.request).then(r=>{if(/fonts\.(googleapis|gstatic)\.com/.test(e.request.url)){const c=r.clone();e.waitUntil(caches.open('font-dailyapp').then(x=>x.put(e.request,c)))}return r})))});
// ตรวจรุ่นใหม่เบื้องหลังเมื่อเครื่องอนุญาต (Chrome และ Edge ที่ติดตั้งแอป) แล้วขึ้นเลขบนไอคอน
addEventListener('periodicsync',e=>{if(e.tag==='ver')e.waitUntil((async()=>{if(registration.waiting)return;await registration.update();const w=registration.installing;if(w)await new Promise(k=>w.addEventListener('statechange',()=>w.state!=='installing'&&k()));if(!registration.waiting||Notification.permission!=='granted')return;
 const c=await caches.open('cnt-daily').then(x=>x.match('./cnt')).then(r=>r?r.text():0);await navigator.setAppBadge?.((+c||0)+1).catch(()=>{});await registration.showNotification('มีเวอร์ชันใหม่ให้อัปเดต',{body:'เปิดแอปแล้วกด อัปเดตล่าสุด',icon:'icon-192.png',tag:'daily-v',lang:'th'})})())});
