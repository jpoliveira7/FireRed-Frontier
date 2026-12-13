// Hosted models: fetch only the GLB needed for an actual battle.
const root=new URL('../models/',import.meta.url),cacheName='arena-hosted-models-5920';
let manifestJob=null,manifestAt=0;const inflight=new Map();
async function manifest(){
 if(manifestJob&&Date.now()-manifestAt<30000)return manifestJob;
 manifestAt=Date.now();manifestJob=(async()=>{const c=new AbortController(),timer=setTimeout(()=>c.abort(),8000);try{const r=await fetch(new URL('asset-manifest.json',root),{cache:'no-store',signal:c.signal});if(!r.ok)return null;const m=await r.json();return m.app==='pokemon-arena'&&m.modelCount===63&&Object.keys(m.models||{}).length===63?m:null}catch{return null}finally{clearTimeout(timer)}})();return manifestJob
}
export async function hostedIds(){const m=await manifest();return new Set(Object.keys(m?.models||{}).map(Number))}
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
