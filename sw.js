const CACHE="salary-tracker-test-ui-v12-isolated";
const SCOPE=new URL(self.registration.scope);
const APP_FILES=["./","./index.html","./manifest.webmanifest","./icon-180.png","./icon-512.png","./favicon.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(APP_FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 // Retire only our two prior test-specific caches; never delete production/browser data.
 for(const old of ["salary-tracker-test-ui-v10","salary-tracker-test-ui-v11-appearance"]) await caches.delete(old);
 await self.clients.claim();
})()));
self.addEventListener("fetch",e=>{
 const request=e.request,url=new URL(request.url);
 if(request.method!=="GET"||url.origin!==SCOPE.origin||!url.pathname.startsWith(SCOPE.pathname))return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const response=await fetch(request);
   if(response.ok)try{await cache.put(request,response.clone())}catch{}
   return response;
  }catch{
   return await cache.match(request)||(request.mode==="navigate"&&await cache.match(new URL("index.html",SCOPE)))||Response.error();
  }
 })());
});
