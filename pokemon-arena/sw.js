'use strict';
const VERSION='73.0.5',PREFIX='arena-shell-',CACHE=PREFIX+VERSION,root=self.registration.scope;
const RELEASE_BLOB='dc052a6beca2230be74c137524205e5c910b9ab4';
const resources=['index.html','game.html?v='+VERSION,'manifest.webmanifest','icon.svg','arena-icon-mewtwo-pikachu-180.png','arena-icon-v2-192.png','arena-icon-v2-512.png','forest-223.jpg','intro-poster-4730.webp','trainer-charmander.webp','offline-v593.mjs','offline-assets.json','beta.html','ads/standalone.html','ads/adsterra-live-v1.js','battle/roster-v316.js?v=680000','story/index.html','story/portraits/oak.png','story/portraits/birch.png','story/portraits/rowan.png','story/portraits/maxie.png','story/portraits/archie.png','story/portraits/cyrus.png','story/portraits/maylene.png','story/portraits/saturn.png','story/portraits/cynthia.png','story/portraits/dawn.png','story/content.mjs','story/parts-02-03.mjs','story/parts-04-05.mjs','story/parts-06-07.mjs','story/parts-08-09.mjs','story/adventure-energy-v63.mjs','daily/index.html','daily/daily-v64.mjs'];
const urls=resources.map(p=>new URL(p,root).href);
const validVersion=v=>typeof v==='string'&&/^\d+\.\d+\.\d+$/.test(v);
function compareVersions(a,b){const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++){if(x[i]!==y[i])return x[i]<y[i]?-1:1}return 0}
function staleCaches(keys){return keys.filter(k=>k.startsWith(PREFIX)&&validVersion(k.slice(PREFIX.length))&&compareVersions(k.slice(PREFIX.length),VERSION)<0)}
function gameRequestKind(v){return v===null||v===VERSION?'current':!validVersion(v)?'invalid':compareVersions(v,VERSION)<0?'older':'newer'}
const unavailable=()=>new Response('Versão não disponível offline. Liga-te à internet.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
async function cachedGame(v){const name=PREFIX+v;if(!(await caches.keys()).includes(name))return undefined;return (await caches.open(name)).match(new URL('game.html?v='+v,root).href)}
async function verifiedGame(response){if(!response?.ok)return false;const bytes=new Uint8Array(await response.clone().arrayBuffer()),prefix=new TextEncoder().encode('blob '+bytes.length+'\0'),all=new Uint8Array(prefix.length+bytes.length);all.set(prefix);all.set(bytes,prefix.length);const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',all)),b=>b.toString(16).padStart(2,'0')).join('');return hash===RELEASE_BLOB}
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);const responses=await Promise.all(urls.map(url=>fetch(new Request(url,{cache:'reload'}))));if(responses.some(r=>!r.ok))throw Error('Release incompleta');if(!await verifiedGame(responses[1]))throw Error('Release incompatível');await Promise.all(urls.map((url,i)=>c.put(url,responses[i])));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();for(const k of staleCaches(await caches.keys()))await caches.delete(k);for(const k of await caches.keys())if(k.startsWith('arena-offline-local-')&&k!=='arena-offline-local-'+VERSION)await caches.delete(k)})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),base=new URL(root);
 if(e.request.method!=='GET')return;
 if(u.origin===base.origin&&e.request.headers.get('X-Arena-Offline-Install')==='1')return;
 const localCache='arena-offline-local-'+VERSION,externalCache='arena-offline-external-v1';
 const cacheHit=async(name,key)=>{try{return await (await caches.open(name)).match(key)}catch{return undefined}};
 if(u.origin!==base.origin){
  if(!['https://cdn.jsdelivr.net','https://raw.githubusercontent.com','https://play.pokemonshowdown.com'].includes(u.origin))return;
  e.respondWith((async()=>{const hit=await cacheHit(externalCache,u.href)||await cacheHit('arena-sprites-v273',u.href);return hit||fetch(e.request)})());return;
 }
 if(!u.pathname.startsWith(base.pathname))return;
 const p=u.pathname.slice(base.pathname.length);
 // Nightfall HD: refresh the published artwork online and retain it for offline use.
 if(['trainer-charmander.webp','offline-v593.mjs','offline-assets.json','beta.html','ads/standalone.html','ads/adsterra-live-v1.js'].includes(p)){
  e.respondWith((async()=>{
   const key=new URL(p,root).href;
   try{const response=await fetch(e.request,{cache:'no-cache'});if(response.ok){try{await (await caches.open(CACHE)).put(key,response.clone())}catch{}return response}}catch{}
   return await cacheHit(CACHE,key)||await cacheHit(localCache,key)||unavailable();
  })());return;
 }
 // Version-specific static modules and media; never substitute cached API or profile data.
 if(/^(?:battle\/|story\/|daily\/|studio\/|[^/]+\.(?:mjs|js|css|mp4|webp|jpg|png|svg|webmanifest)$)/.test(p)&&p!=='sw.js'&&p!=='battle/roster-v316.js'&&p!=='intro-poster-4730.webp'&&p!=='intro-mobile.mp4'){
  e.respondWith((async()=>{
   const rev=u.searchParams.get('v');
   if(p.startsWith('battle/')&&/^\d{6}[a-z]*$/.test(rev||'')&&Number(rev.slice(0,6))>660000){try{const response=await fetch(e.request,{cache:'no-store'});if(response.ok)return response;}catch{}const local=await cacheHit(localCache,new URL(p,root).href);return local||unavailable();}
   const key=new URL(p,root).href,hit=await cacheHit(localCache,key)||await cacheHit(CACHE,key);
   if(!hit)return fetch(e.request);
   const range=e.request.headers.get('Range');if(!range)return hit;
   const bytes=await hit.arrayBuffer(),m=/^bytes=(\d+)-(\d*)$/.exec(range);if(!m)return fetch(e.request);
   const start=Number(m[1]),end=m[2]?Math.min(Number(m[2]),bytes.byteLength-1):bytes.byteLength-1;
   if(start>=bytes.byteLength||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.byteLength}});
   return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':hit.headers.get('Content-Type')||'application/octet-stream','Accept-Ranges':'bytes','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+bytes.byteLength}});
  })());return;
 }
 if(p==='intro-mobile.mp4'&&u.searchParams.get('v')==='475000'){
  e.respondWith((async()=>{
   try{
    const cache=await caches.open(CACHE),key=new URL('intro-mobile.mp4?v=475000',root).href;let hit=await cacheHit(localCache,new URL(p,root).href)||await cache.match(key);
    if(!hit){for(const name of (await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE)){hit=await (await caches.open(name)).match(key);if(hit){await cache.put(key,hit.clone());break}}}
    if(!hit){if(!e.request.headers.get('Range')){const response=await fetch(e.request);if(response.ok&&response.status===200)await cache.put(key,response.clone());return response}return fetch(e.request)}
    const range=e.request.headers.get('Range');if(!range)return hit;
    const m=/^bytes=(\d+)-(\d*)$/.exec(range);if(!m)return fetch(e.request);
    const bytes=await hit.arrayBuffer(),start=Number(m[1]),end=m[2]?Math.min(Number(m[2]),bytes.byteLength-1):bytes.byteLength-1;
    if(start>=bytes.byteLength||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.byteLength}});
    return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+bytes.byteLength}})
   }catch{return fetch(e.request)}
  })());return;
 }
 if(!p.startsWith('story/portraits/')&&!['','index.html','game.html','manifest.webmanifest','icon.svg','arena-icon-mewtwo-pikachu-180.png','arena-icon-v2-192.png','arena-icon-v2-512.png','forest-223.jpg','intro-poster-4730.webp','battle/roster-v316.js','battle/index.html','story/index.html','story/content.mjs','story/parts-02-03.mjs','story/parts-04-05.mjs','story/parts-06-07.mjs','story/parts-08-09.mjs'].includes(p))return;
 e.respondWith((async()=>{
  const v=p==='game.html'?u.searchParams.get('v'):null,kind=p==='game.html'?gameRequestKind(v):null;
  // Never substitute current HTML for an explicitly requested older build.
  if(kind==='older'){try{return await cachedGame(v)||unavailable()}catch{return unavailable()}}
  if(kind==='invalid')return unavailable();
  // The installed game's bytes are pinned to this worker's release, even while a newer release is being deployed.
  if(kind==='current'){try{const hit=await cachedGame(VERSION);if(hit?.ok)return hit;const response=await fetch(e.request,{cache:'no-store'});return await verifiedGame(response)?response:unavailable()}catch{return unavailable()}}
  if(p==='battle/roster-v316.js'&&u.searchParams.get('v')==='680000'||p==='intro-poster-4730.webp'){try{const hit=await (await caches.open(CACHE)).match(u.href);if(hit?.ok)return hit}catch{}}
  try{const response=await fetch(e.request,{cache:'no-store'});if(response.ok||response.status<500)return response}catch{}
  if(kind==='newer'){try{return await cachedGame(v)||unavailable()}catch{return unavailable()}}
  try{const c=await caches.open(CACHE),key=p==='game.html'?urls[1]:p===''||p==='index.html'?urls[0]:p==='battle/roster-v316.js'?new URL('battle/roster-v316.js?v=680000',root).href:new URL(p,root).href;return await c.match(key)||unavailable()}catch{return unavailable()}
 })());
});
