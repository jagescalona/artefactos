/* La app abre sin conexión: la página, primero de la red (si tarda más de 3 s, la guardada); lo demás, lo guardado.
   Las llamadas a la Sheet no pasan por aquí: ni se guardan ni se tocan. */
const V='listas-1',FIJO=['letra/500.woff2','letra/600.woff2','letra/700.woff2','manifest.webmanifest','iconos/icono-192.png','iconos/icono-512.png','iconos/icono-512-mask.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(['./',...FIJO])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('listas-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(V),red=fetch('./',{cache:'no-cache'}).then(r=>{if(r.ok)c.put('./',r.clone());return r});red.catch(()=>{});
  const r=await Promise.race([red.catch(()=>null),new Promise(k=>setTimeout(k,3000))]);return r&&r.ok?r:await c.match('./')||red})());return}
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
