const CACHE="cisey-asistan-v1.2.2";
const ASSETS=["./","./index.html","./rehber.html","./style.css?v=21","./app.js?v=21","./model.js?v=21","./db.js?v=21","./manifest.webmanifest","./icon.svg","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(ASSETS.map(url=>new Request(url,{cache:"reload"})));await self.skipWaiting();})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{await self.clients.claim();await Promise.all((await caches.keys()).filter(k=>k.startsWith("cisey-asistan-")&&k!==CACHE).map(k=>caches.delete(k)));})()));
self.addEventListener("fetch",e=>{const url=new URL(e.request.url),scope=new URL(self.registration.scope);if(e.request.method!=="GET"||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 if(url.pathname.endsWith("/renewals.html")||url.pathname.endsWith("/renewal-config.js"))return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);if(e.request.mode==="navigate"&&[scope.pathname+"rehber",scope.pathname+"rehber.html"].includes(url.pathname)){const page=await c.match("./rehber.html");if(page)return page.redirected?new Response(await page.text(),{headers:{"Content-Type":"text/html; charset=utf-8"}}):page;}if(e.request.mode==="navigate"&&(url.pathname===scope.pathname||url.pathname===scope.pathname+"index.html"))return (await c.match("./index.html"))||fetch(e.request);return (await c.match(e.request))||fetch(e.request);})());
});
