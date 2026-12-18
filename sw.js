const CACHE="cisey-asistan-v1.0.0-tires";
const ASSETS=["./","./index.html","./style.css?v=17-tires","./app.js?v=17-tires","./model.js?v=17-tires","./db.js?v=17-tires","./manifest.webmanifest","./icon.svg","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(ASSETS.map(url=>new Request(url,{cache:"reload"})));await self.skipWaiting();})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{await self.clients.claim();await Promise.all((await caches.keys()).filter(k=>k.startsWith("cisey-asistan-")&&k!==CACHE).map(k=>caches.delete(k)));})()));
self.addEventListener("fetch",e=>{const url=new URL(e.request.url),scope=new URL(self.registration.scope);if(e.request.method!=="GET"||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);if(e.request.mode==="navigate"&&(url.pathname===scope.pathname||url.pathname===scope.pathname+"index.html"))return (await c.match("./index.html"))||fetch(e.request);return (await c.match(e.request))||fetch(e.request);})());
});
