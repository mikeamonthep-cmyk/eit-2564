const V='mecalc-4733607e73',F={"index.html": "9b472ab2989fb7d729094523c68b08037c515631d872164fe9798e17035366cd", "book.bin": "105076c09e9af0fdaa7b8ca1b3777307ab77f9da8efce503f0534ac783c5233e", "manifest.webmanifest": "fad73bd0370e16bf906cb8fe1998f207263319750757cbd884e52868cfe89630", "icon-180.png": "16b0eb4826308bea8335c0ae3852f659e919e073b7c4f33cec96d10510a81bae", "icon-192.png": "fe14e94dad2269ea4f83a34aeec60372a44038e287588626f5766a8a8954e760", "icon-512.png": "65cd045b82b03822ea498edbea71f8668c9a98a190d4b41a828c15de38b71732"};
// ตรวจผลรวมทุกไฟล์ก่อนเก็บ ถ้าไฟล์บนเว็บยังอัปเดตไม่ครบจะไม่ใช้รุ่นใหม่
const get=async(c,f)=>{const r=await fetch(f+'?'+F[f].slice(0,12),{cache:'reload'}),b=await r.arrayBuffer(),h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');if(!r.ok||h!==F[f])throw Error('old '+f);
 const o=()=>new Response(b,{headers:{'content-type':r.headers.get('content-type')||''}});await c.put(f,o());if(f==='index.html')await c.put('./',o())};
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(Object.keys(F).map(f=>get(c,f)))).then(()=>{if(!registration.active)return skipWaiting()})));
// รุ่นใหม่รอจนผู้ใช้กดอัปเดต หรือปิดแอป
addEventListener('message',e=>{if(e.data==='go')skipWaiting()});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mecalc-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:e.request.mode==='navigate'})).then(h=>h||fetch(e.request)))});
// กดแจ้งเตือนแล้วเปิดแอป ส่วน push ใช้เมื่อเจ้าของเปิดบริการส่งแจ้งเตือนตอนปิดแอป
addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(w=>w[0]?w[0].focus():clients.openWindow('./')))});
addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}e.waitUntil(Promise.all([registration.showNotification(String(d.title||'คำนวณ M&E'),{body:String(d.body||'มีเวอร์ชันใหม่ให้อัปเดต'),icon:'icon-192.png',tag:'mecalc',lang:'th'}),navigator.setAppBadge?.(1)?.catch(()=>{})]))});
// ตรวจรุ่นใหม่เบื้องหลังเมื่อเครื่องอนุญาต (Chrome และ Edge ที่ติดตั้งแอป) แล้วขึ้นเลขบนไอคอน
addEventListener('periodicsync',e=>{if(e.tag==='ver')e.waitUntil((async()=>{if(registration.waiting)return;await registration.update();const w=registration.installing;if(w)await new Promise(k=>w.addEventListener('statechange',()=>w.state!=='installing'&&k()));if(!registration.waiting||Notification.permission!=='granted')return;
 const c=await caches.open('cnt-me').then(x=>x.match('./cnt')).then(r=>r?r.text():0);await navigator.setAppBadge?.((+c||0)+1).catch(()=>{});await registration.showNotification('มีเวอร์ชันใหม่ให้อัปเดต',{body:'เปิดแอปแล้วกด อัปเดตล่าสุด',icon:'icon-192.png',tag:'me-v',lang:'th'})})())});
