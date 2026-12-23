const cacheName='studio-beta-8e195d1a04a327f64af8'
self.oninstall=e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName)
 await c.add(new Request('/',{cache:'reload'}))
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('studio-beta-')&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})())
self.onfetch=e=>{
 const u=new URL(e.request.url)
 if(e.request.mode!=='navigate'||u.origin!==location.origin||!['/','/index.html'].includes(u.pathname))return
 e.respondWith((async()=>{
  const c=await caches.open(cacheName)
  try{
   const r=await fetch('/',{cache:'no-store'})
   if(r.ok){await c.put('/',r.clone());return r}
  }catch{}
  return await c.match('/')||Response.error()
 })())
}
