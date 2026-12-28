// guarda o aplicativo no aparelho: tela sempre da internet quando houver, dados e letras do que já foi baixado
importScripts('dados/versao.js');
const D='dados-'+VERSAO,T='tela';
const TELA=['./','index.html','app.js','mapa.js','app.webmanifest','icones/192.png'];
addEventListener('install',e=>e.waitUntil(caches.open(T).then(c=>c.addAll(TELA)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==D&&x!==T).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(/\/(dados|fontes|icones)\//.test(u.pathname))e.respondWith(caches.open(D).then(async c=>{const g=await c.match(e.request);if(g)return g;const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}));
  else e.respondWith(caches.open(T).then(async c=>{try{const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}catch(x){return await c.match(e.request,{ignoreSearch:true})||await c.match('./')||Promise.reject(x)}}));
});
