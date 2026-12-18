const nameVQ='vocab-quest-2.6.0'
self.oninstall=e=>e.waitUntil(caches.open(nameVQ).then(c=>c.addAll(['./','./index.html','./Mitr-Regular.ttf','./Mitr-SemiBold.ttf','./words.js','./trail.js','./trail.css','./polish.css','./redesign.css','./home.js','./home.css','./art/lesson-scenes.webp','./art/frog.svg','./art/pond.svg','./art/icons.svg','./market.png','./night.png','./meadow.png','./icon.png','./large.png','./manifest.webmanifest'].map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('vocab-quest-')&&k!==nameVQ).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
 e.respondWith(caches.open(nameVQ).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))
}
