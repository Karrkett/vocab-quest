const nameVQ='vocab-quest-1.3.0'
self.oninstall=e=>e.waitUntil(caches.open(nameVQ).then(c=>c.addAll(['./','./index.html','./words.js','./icon.png','./large.png','./manifest.webmanifest'].map(url=>new Request(url,{cache:'reload'})))))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('vocab-quest-')&&k!==nameVQ).map(k=>caches.delete(k)))))
self.onfetch=e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
 e.respondWith(caches.open(nameVQ).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))
}
