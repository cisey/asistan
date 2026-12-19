const CACHE="cisey-asistan-v1.4.0";
const ASSETS=["./","./rehber.html","./style.css?v=24","./app.js?v=24","./secure-backup.js?v=2","./backup-ui.js?v=2","./model.js?v=23","./db.js?v=23","./manifest.webmanifest","./icon.svg","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);await c.addAll(ASSETS.map(url=>new Request(url,{cache:"reload"})));await self.skipWaiting();
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 await self.clients.claim();await Promise.all((await caches.keys()).filter(k=>k.startsWith("cisey-asistan-")&&k!==CACHE).map(k=>caches.delete(k)));
})()));
async function cachedPage(cache,key){
 const page=await cache.match(key);
 // A cached redirect response cannot satisfy a Chrome navigation in manual redirect mode.
 if(page?.redirected)return new Response(await page.text(),{headers:{"Content-Type":"text/html; charset=utf-8"}});
 return page;
}
self.addEventListener("fetch",e=>{
 const url=new URL(e.request.url),scope=new URL(self.registration.scope),p=url.pathname;
 if(e.request.method!=="GET"||url.origin!==scope.origin||!p.startsWith(scope.pathname))return;
 if(["renewals","renewals.html","renewal-config.js"].some(name=>p===scope.pathname+name))return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  if(e.request.mode==="navigate"){
   if([scope.pathname,scope.pathname+"index.html",scope.pathname+"asistan-ac"].includes(p))
    return (await cachedPage(c,"./"))||fetch(e.request);
   if([scope.pathname+"rehber",scope.pathname+"rehber.html"].includes(p))
    return (await cachedPage(c,"./rehber.html"))||fetch(e.request);
  }
  return (await c.match(e.request))||fetch(e.request);
 })());
});
