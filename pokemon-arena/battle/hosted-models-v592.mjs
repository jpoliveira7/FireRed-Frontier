// Hosted models: fetch only the GLB needed for an actual battle.
const root=new URL('../models/',import.meta.url),cacheName='arena-hosted-models-5920',manifestURL=new URL('asset-manifest.json',root).href;
let manifestJob=null,manifestAt=0,manifestOffline=false;const inflight=new Map();
function validManifest(m){return m?.app==='pokemon-arena'&&m.modelCount===63&&Object.keys(m.models||{}).length===63&&Object.entries(m.models).every(([id,s])=>/^\d+$/.test(id)&&Number.isSafeInteger(s.bytes)&&s.bytes>0&&s.bytes<=40*1024*1024&&/^[a-f0-9]{64}$/.test(s.sha256));}
async function manifest(){
 if(manifestJob&&Date.now()-manifestAt<30000&&globalThis.navigator?.onLine!==false)return manifestJob;
 manifestAt=Date.now();manifestJob=(async()=>{const c=new AbortController(),timer=setTimeout(()=>c.abort(),8000);try{if(globalThis.navigator?.onLine===false)throw Error('offline');const r=await fetch(manifestURL,{cache:'no-store',signal:c.signal});if(!r.ok)throw Error('manifest');const m=await r.clone().json();if(!validManifest(m))throw Error('manifest');manifestOffline=false;try{await (await caches.open(cacheName)).put(manifestURL,r)}catch{}return m}catch{manifestOffline=true;try{const hit=await (await caches.open(cacheName)).match(manifestURL),m=await hit?.json();return validManifest(m)?m:null}catch{return null}}finally{clearTimeout(timer)}})();return manifestJob
}
export async function hostedIds(){const m=await manifest();if(!manifestOffline&&globalThis.navigator?.onLine!==false)return new Set(Object.keys(m?.models||{}).map(Number));const ids=new Set();try{const cache=await caches.open(cacheName);for(const [id,s] of Object.entries(m?.models||{})){const u=new URL(id+'.glb',root);u.searchParams.set('sha',s.sha256);if(await cache.match(u.href))ids.add(Number(id))}}catch{}return ids}
export async function hostedModel(id,inspect){
 const m=await manifest(),spec=m?.models?.[id];if(!spec)return null;
 const url=new URL(id+'.glb',root);url.searchParams.set('sha',spec.sha256);
 if(inflight.has(id))return inflight.get(id);
 const job=(async()=>{let cache;try{cache=await caches.open(cacheName)}catch{}
 const verify=async b=>{if(b.byteLength!==spec.bytes)throw Error('Tamanho inválido');await inspect(b);return b};
 try{const hit=await cache?.match(url.href);if(hit){try{return await verify(await hit.arrayBuffer())}catch{await cache.delete(url.href)}}}catch{}
 for(let attempt=0;attempt<2;attempt++){const c=new AbortController(),timer=setTimeout(()=>c.abort(),45000);
 try{const r=await fetch(url,{signal:c.signal,cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);const b=await verify(await r.arrayBuffer());try{await cache?.put(url.href,new Response(b,{headers:{'Content-Type':'model/gltf-binary'}}))}catch{}return b}catch{}finally{clearTimeout(timer)}}return null})();
 inflight.set(id,job);try{return await job}finally{inflight.delete(id)}
}
