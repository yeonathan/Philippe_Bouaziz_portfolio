const cacheName='cardiastre-iphone-v2'
const root=self.registration.scope
const page=root+'index.html'
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll([page,root+'app.webmanifest'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const req=e.request
 const key=req.url.split('?')[0]
 if(req.method!=='GET'||![page,root,root+'app.webmanifest'].includes(key))return
 const target=key===root?page:key
 e.respondWith((async()=>{
 const c=await caches.open(cacheName)
 try{const res=await fetch(target,{cache:'no-cache'});if(res.ok){await c.put(target,res.clone());return res}}catch{}
 return (await c.match(target))||Response.error()
 })())
})