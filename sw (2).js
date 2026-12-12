/* STS Marketplace : garde l'application et Firebase en mémoire pour un démarrage rapide même avec internet lent */
const V="sts-v33";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(["./","index.html","manifest.json"]).catch(()=>{})))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  /* Firebase (fichiers fixes), polices, icônes : d'abord la mémoire */
  if(u.hostname==="www.gstatic.com"||u.hostname==="cdn.jsdelivr.net"||u.hostname==="fonts.gstatic.com"||u.hostname==="fonts.googleapis.com"){
    e.respondWith(caches.open(V).then(async c=>{const m=await c.match(r);if(m)return m;try{const n=await fetch(r);if(n&&(n.ok||n.type==="opaque"))c.put(r,n.clone());return n}catch(err){return Response.error()}}));
    return;
  }
  /* Fichiers de l'application : réseau, mais après 3 secondes on prend la mémoire */
  if(u.origin===location.origin){
    e.respondWith((async()=>{
      const c=await caches.open(V),cached=await c.match(r,{ignoreSearch:true});
      const net=fetch(r,{cache:"no-cache"}).then(n=>{if(n&&n.ok)c.put(r,n.clone());return n});
      if(!cached)return net.catch(()=>Response.error());
      return Promise.race([net,new Promise(res=>setTimeout(()=>res(cached),3000))]).catch(()=>cached);
    })());
  }
});
