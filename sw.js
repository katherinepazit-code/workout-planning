const CACHE='my-training-v1.4.1';
const ASSETS=['./','./index.html','./library.js?v=1.4.1','./engine.js?v=1.4.1','./app.js?v=1.4.1','./styles.css?v=1.4.1','./manifest.json?v=1.4.1','./icon.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k==='training-v1'||(k.startsWith('my-training-')&&k!==CACHE)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const r=event.request;if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin)return;
 event.respondWith(fetch(r).then(async response=>{if(response.ok){const c=await caches.open(CACHE);await c.put(r,response.clone())}return response}).catch(async()=>{const c=await caches.open(CACHE);return (await c.match(r))||(r.mode==='navigate'?await c.match('./index.html'):Response.error())}));
});
