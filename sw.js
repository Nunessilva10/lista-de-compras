// Guarda o app no aparelho para abrir sem internet. Trocar o número a cada versão.
const V="compras-v2",F=["./","index.html","app.js","catalogo.js","rubik.woff2","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("compras-")&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
 e.respondWith(caches.open(V).then(async c=>{const g=await c.match(e.request,{ignoreSearch:true})||(e.request.mode==="navigate"?await c.match("index.html"):null);return g||fetch(e.request)}))});
