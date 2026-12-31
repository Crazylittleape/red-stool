/* 红凳子离线用：页面先问网上要最新的，三秒没回应就用手机里存的；图片名字带指纹，存过就不再下 */
const PAGE="stool-page",ART="stool-art",HOME=new URL("./",self.location).href;
self.addEventListener("install",e=>e.waitUntil(caches.open(PAGE).then(c=>c.add(new Request(HOME,{cache:"no-cache"}))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
async function page(req,e){
  const c=await caches.open(PAGE),old=await c.match(HOME);
  const net=fetch(HOME,{cache:"no-cache"}).then(async r=>{if(r.ok)await c.put(HOME,r.clone());return r});
  if(!old)return net;
  e.waitUntil(net.catch(()=>{}));
  return Promise.race([net.then(r=>r.ok?r:old),new Promise(ok=>setTimeout(()=>ok(old),3000))]).catch(()=>old);
}
async function art(req){
  const c=await caches.open(ART),hit=await c.match(req.url);if(hit)return hit;
  const r=await fetch(req);if(r.ok)await c.put(req.url,r.clone());return r;
}
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);if(e.request.method!=="GET"||!u.href.startsWith(HOME))return;
  if(e.request.mode==="navigate"){const f=u.pathname.slice(new URL(HOME).pathname.length);if(f===""||f==="index.html")e.respondWith(page(e.request,e))}
  else if(u.href.startsWith(HOME+"art/")&&u.pathname.endsWith(".webp"))e.respondWith(art(e.request));
});
