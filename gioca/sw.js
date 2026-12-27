// Keeps the whole game on the device: it opens at once, also without internet, and a new version is fetched behind the scenes.
// Every release has its own number here, so the browser notices by itself that something changed.
const V='2026-12-27-99d988',/* fingerprint of the page */H='cc45aa20198d36f29f6eb820f7d494caca7b2f99aaeb1228c4433d345f0e5b24',C='redimon-'+V,EXTRA=['manifest.webmanifest','../img/icona-192.png','../img/icona-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 // the number in the address goes past any older copy kept along the way; the page must really be the new one
 const r=await fetch('index.html?v='+V,{cache:'reload'});if(!r.ok)throw new Error('page '+r.status);const t=await r.arrayBuffer(),h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',t))].map(b=>b.toString(16).padStart(2,'0')).join('');if(h!=H)throw new Error('not the page of this version, or only a part of it');
 const c=await caches.open(C);await c.put('./',new Response(t,{headers:{'content-type':'text/html;charset=utf-8'}}));await Promise.all(EXTRA.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})));
 if(!self.registration.active)await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('redimon-')&&k!=C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data=='vai')self.skipWaiting()});
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET'||u.origin!=location.origin||u.searchParams.has('v'))return;const home=new URL('./',location.href).pathname,page=u.pathname==home||u.pathname==home+'index.html';
 // a download of the file must be the file on the site, not the copy kept here
 if(page&&q.mode!='navigate')return;if(!page&&!EXTRA.some(x=>new URL(x,location.href).pathname==u.pathname))return;
 e.respondWith((async()=>{const c=await caches.open(C),h=await c.match(page?'./':u.pathname);return h??fetch(q)})())});
