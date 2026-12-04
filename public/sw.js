const V='gp-studio-v3', CORE=['./','index.html','styles.css','app.js','config.js','manifest.webmanifest','vendor/flatpickr.min.js','vendor/flatpickr.min.css','vendor/jspdf.umd.min.js','assets/logo.png','assets/qr-landbank.jpg','assets/qr-gcash.jpg','icons/icon-192.png','icons/icon-512.png'];
const put=(r,x)=>{ if(x&&(x.ok||x.type==='opaque')){ const c=x.clone(); caches.open(V).then(h=>h.put(r,c)); } return x; };
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url), same=u.origin===location.origin;
  if(r.mode==='navigate'){ e.respondWith(fetch(r).then(x=>put('index.html',x)).catch(()=>caches.match('index.html'))); return; }
  if(same&&u.pathname.startsWith('/api/')){ // network first, so edits show up immediately; cached copy works offline
    if(r.headers.has('Authorization')) return;
    e.respondWith(fetch(r).then(x=>put(r,x)).catch(()=>caches.match(r))); return;
  }
  if(same||/fonts\.(googleapis|gstatic)\.com|blob\.vercel-storage\.com/.test(u.host)){ // cache first, refresh in background
    e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(x=>put(r,x))).catch(()=>caches.match(r)));
    if(same) e.waitUntil(fetch(r).then(x=>put(r,x)).catch(()=>{}));
  }
});
