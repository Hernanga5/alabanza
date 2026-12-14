const C='alabanza-v15',SHELL=['./','index.html','songs.enc','fb14.js','equipo14.js','firebase-config.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C&&!x.startsWith('alab-adornos')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const put=(req,r)=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp))}return r};
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!='GET')return;
 const u=new URL(req.url);
 // Letras y librería de Firebase: siempre lo guardado (no cambian)
 if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)||(u.hostname=='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))){
  e.respondWith(caches.match(req).then(r=>r||fetch(req).then(x=>put(req,x))));return}
 if(u.origin!=location.origin)return; // Firebase en vivo: directo, sin tocar
 // Página: si internet tarda más de 2.5 s, abre lo guardado. Cantos y demás archivos: lo guardado y se actualiza por detrás
 e.respondWith((async()=>{
  const cached=await caches.match(req,{ignoreSearch:true});
  const net=fetch(req).then(x=>put(req,x));
  if(!cached)return net.catch(()=>caches.match('index.html'));
  e.waitUntil(net.catch(()=>{}));
  if(req.mode!='navigate')return cached; // archivos: lo guardado al instante, se actualiza para la próxima
  return Promise.race([net.catch(()=>cached),new Promise(ok=>setTimeout(()=>ok(cached),2500))]);
 })());
});
