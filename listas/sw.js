/* La app abre sin conexión: la página, primero de la red (si tarda más de 3 s, la guardada); lo demás, lo guardado.
   Las llamadas a la Sheet no pasan por aquí: ni se guardan ni se tocan. */
const V='listas-2',FIJO=['letra/500.woff2','letra/600.woff2','letra/700.woff2','manifest.webmanifest','iconos/icono-192.png','iconos/marca.png','iconos/icono-512.png','iconos/icono-512-mask.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(['./',...FIJO])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('listas-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(V),red=fetch('./',{cache:'no-cache'}).then(r=>{if(r.ok)c.put('./',r.clone());return r});red.catch(()=>{});
  const r=await Promise.race([red.catch(()=>null),new Promise(k=>setTimeout(k,3000))]);return r&&r.ok?r:await c.match('./')||red})());return}
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});

/* Un aviso llega sin texto: se le pregunta a la Sheet qué hay de nuevo y se pone una notificación por pestaña, sin sonido.
   Mientras no se abra esa pestaña (o se quite a mano), Android deja la marca en el icono. */
const PES={N:['Semanas','semanas'],K:['Niños','ninos']},pon=(t,b)=>self.registration.showNotification('Nuevo en '+PES[t][0],{tag:t,body:b,icon:'iconos/icono-192.png',badge:'iconos/marca.png',silent:true,data:PES[t][1]});
self.addEventListener('push',e=>e.waitUntil((async()=>{
 let nu=null;try{const r=await(await caches.open('llave-listas')).match('llave'),k=await r.json();nu=(await(await fetch(k.u,{method:'POST',body:JSON.stringify({token:k.t,nuevo:1}),credentials:'omit'})).json()).nu}catch{}
 const hay=nu?Object.keys(PES).filter(t=>nu[t]&&nu[t].c):[];
 for(const t of hay)await pon(t,nu[t].l.slice().reverse().join('\n'));
 if(!nu)await self.registration.showNotification('Listas de casa',{tag:'N',body:'Hay algo nuevo',icon:'iconos/icono-192.png',badge:'iconos/marca.png',silent:true,data:'semanas'});
 if(hay.length&&self.navigator.setAppBadge)await self.navigator.setAppBadge(hay.reduce((a,t)=>a+nu[t].c,0)).catch(()=>{});
 for(const c of await self.clients.matchAll({type:'window'}))c.postMessage({nuevo:1});
})()));
self.addEventListener('notificationclick',e=>{const h=e.notification.data;e.notification.close();e.waitUntil((async()=>{const l=await self.clients.matchAll({type:'window',includeUncontrolled:true}),c=l.find(x=>x.url.startsWith(self.registration.scope));
 if(c){c.postMessage({ve:h});return c.focus()}return self.clients.openWindow('./#'+h)})())});
