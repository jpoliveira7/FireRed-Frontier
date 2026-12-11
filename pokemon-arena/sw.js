'use strict';
const VERSION='31.31.0',PREFIX='arena-shell-',CACHE=PREFIX+VERSION,root=self.registration.scope;
const resources=['index.html','game.html?v='+VERSION,'manifest.webmanifest','icon.svg','forest-223.jpg','battle/roster-v316.js?v=321000'];
const urls=resources.map(p=>new URL(p,root).href);
const validVersion=v=>typeof v==='string'&&/^\d+\.\d+\.\d+$/.test(v);
function compareVersions(a,b){const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++){if(x[i]!==y[i])return x[i]<y[i]?-1:1}return 0}
function staleCaches(keys){return keys.filter(k=>k.startsWith(PREFIX)&&validVersion(k.slice(PREFIX.length))&&compareVersions(k.slice(PREFIX.length),VERSION)<0).sort((a,b)=>compareVersions(b.slice(PREFIX.length),a.slice(PREFIX.length))).slice(1)}
function gameRequestKind(v){return v===null||v===VERSION?'current':!validVersion(v)?'invalid':compareVersions(v,VERSION)<0?'older':'newer'}
const unavailable=()=>new Response('Versão não disponível offline. Liga-te à internet.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
async function cachedGame(v){const name=PREFIX+v;if(!(await caches.keys()).includes(name))return undefined;return (await caches.open(name)).match(new URL('game.html?v='+v,root).href)}
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(urls.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();for(const k of staleCaches(await caches.keys()))await caches.delete(k)})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),base=new URL(root);
 if(e.request.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
 const p=u.pathname.slice(base.pathname.length);
 if(!['','index.html','game.html','manifest.webmanifest','icon.svg','forest-223.jpg','battle/roster-v316.js'].includes(p))return;
 e.respondWith((async()=>{
  const v=p==='game.html'?u.searchParams.get('v'):null,kind=p==='game.html'?gameRequestKind(v):null;
  // Never substitute current HTML for an explicitly requested older build.
  if(kind==='older'){try{return await cachedGame(v)||unavailable()}catch{return unavailable()}}
  if(kind==='invalid')return unavailable();
  try{const response=await fetch(e.request,{cache:'no-cache'});if(response.ok||response.status<500)return response}catch{}
  if(kind==='newer'){try{return await cachedGame(v)||unavailable()}catch{return unavailable()}}
  try{const c=await caches.open(CACHE),key=p==='game.html'?urls[1]:p===''||p==='index.html'?urls[0]:p==='battle/roster-v316.js'?new URL('battle/roster-v316.js?v=321000',root).href:new URL(p,root).href;return await c.match(key)||unavailable()}catch{return unavailable()}
 })());
});
