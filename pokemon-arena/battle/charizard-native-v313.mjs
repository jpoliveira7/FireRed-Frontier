import {hostedModel} from './hosted-models-v592.mjs';
import {compactGLB,digestGLB,autoOptimizeEnabled} from './glb-optimize-v3119.mjs';
// Exact user-supplied GLB, stored on device only. No copyrighted model bytes in repository.
export const CHARIZARD_FILE='Charizard 2.glb';
export const CHARIZARD_SHA='a56e8507cd876cfb1d499df103d30f4dc84051304f71f9e863708b906d2ccd19';
export const CHARIZARD_CLIPS=Object.freeze(['Appeal','Attack 1','Attack 3','Battle Idle','Damage 1','Damage 2','Damage 3','Down','Eye Animation','Happy','Idle','Idle Variation 3','Jump Up','Ranged Attack 1','Ranged Attack 2','Ranged Attack 2 (Loop 2)','Refresh','Roar']);
const COMPACT={size:9621376,sha:'cf7ce74f4a9775e274c777281d57c4c4986f29b6f1ba63e4f3af9cfd22291122',keep:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17].map(i=>CHARIZARD_CLIPS[i])};
export async function inspectCharizard(bytes){
 if(bytes instanceof ArrayBuffer&&bytes.byteLength===COMPACT.size){if(await digestGLB(bytes)!==COMPACT.sha)throw Error('GLB compacto inválido.');return {bytes:bytes.byteLength,clips:COMPACT.keep.length,joints:104};}
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength!==10051792)throw Error('Seleciona Charizard 2.glb completo (10,05 MB).');
 const v=new DataView(bytes),n=v.getUint32(12,true);
 if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==bytes.byteLength||v.getUint32(16,true)!==0x4e4f534a||n+28>bytes.byteLength)throw Error('GLB inválido.');
 const d=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,n))),bin=v.getUint32(20+n,true);
 if(v.getUint32(24+n,true)!==0x004e4942||28+n+bin!==bytes.byteLength||d.buffers?.[0]?.byteLength>bin||d.bufferViews?.some(b=>(b.byteOffset||0)+b.byteLength>bin))throw Error('GLB incompleto.');
 if(d.extras?.sourceModel!=='pm0006_00_00'||new Set(d.skins.flatMap(s=>s.joints)).size!==104||d.animations.length!==18||!CHARIZARD_CLIPS.every(name=>d.animations.some(a=>a.name===name)))throw Error('Modelo Charizard incompatível.');
 if(!globalThis.crypto?.subtle)throw Error('Importação requer HTTPS.');
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(sha!==CHARIZARD_SHA)throw Error('O GLB não corresponde ao ficheiro original.');
 return {bytes:bytes.byteLength,clips:18,joints:104};
}
const DB='arena-local-charizard-v313',STORE='models',KEY='charizard-006';
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{r.result.createObjectStore(STORE)};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Armazenamento ocupado.'));});}
async function request(mode,fn){const db=await openDB();try{return await new Promise((resolve,reject)=>{let value;const tx=db.transaction(STORE,mode),r=fn(tx.objectStore(STORE));r.onsuccess=()=>{value=r.result};r.onerror=()=>reject(r.error);tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Operação cancelada.'));});}finally{db.close();}}
export async function saveCharizard(file){let bytes=await file.arrayBuffer(),info=await inspectCharizard(bytes);if(autoOptimizeEnabled()&&bytes.byteLength!==COMPACT.size){try{const out=compactGLB(bytes,COMPACT.keep),report=await inspectCharizard(out);bytes=out;info=report;}catch(e){console.warn('Original preservado:',e);}}await request('readwrite',s=>s.put(bytes,KEY));return info;}
async function loadLocal592Charizard(){try{const bytes=await request('readonly',s=>s.get(KEY));if(!bytes)return null;await inspectCharizard(bytes);return bytes;}catch(e){console.warn('Charizard local indisponível',e);return null;}}
export async function optimizeCharizard(){const bytes=await request('readonly',s=>s.get(KEY));if(!bytes)return null;await inspectCharizard(bytes);if(bytes.byteLength===COMPACT.size)return {before:bytes.byteLength,after:bytes.byteLength};const out=compactGLB(bytes,COMPACT.keep);await inspectCharizard(out);await request('readwrite',s=>s.put(out,KEY));return {before:bytes.byteLength,after:out.byteLength};}
export async function clearCharizard(){await request('readwrite',s=>s.delete(KEY));}
const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
export function charizardClip(mode,m={},age=0){
 const style=Math.abs(Math.trunc(m.style||0)),phase=clamp(m.ap),kind=m.kind||'',name=String(m.attackName||'').toLowerCase();
 if(mode==='intro')return {name:'Roar',phase:clamp(age/1.1)};
 if(mode==='win')return {name:'Happy',phase:clamp(age/1.6)};
 if(mode==='faint'||mode==='ko')return {name:'Down',phase:clamp(age/1.1)};
 if(mode==='hit')return {name:['Damage 1','Damage 2','Damage 3'][style%3],phase:clamp(m.hitProgress??age/.5)};
 if(mode==='dodge'||mode==='jump')return {name:'Jump Up',phase:clamp(m.dodgeProgress??age/.55)};
 if(mode==='charge')return {name:'Refresh',phase:clamp(age/1.4)};
 if(['rush','attack','wind','strike'].includes(mode)){
  const melee=mode==='rush'||kind==='basic'||kind==='rush'||kind==='melee';
  const ranged=kind==='super'||/blast|explos|inferno|overheat|fire spin|fire blast/.test(name)?'Ranged Attack 2 (Loop 2)':/flame|chama|fogo|fire/.test(name)||style%2?'Ranged Attack 2':'Ranged Attack 1';
  return {name:melee?(style%2?'Attack 3':'Attack 1'):ranged,phase};
 }
 if(mode==='guard'||mode==='run'||mode==='move'||m.alert)return {name:'Battle Idle',loop:true};
 if(age>6&&age%9<2)return {name:'Idle Variation 3',phase:(age%9)/2};
 return {name:'Idle',loop:true};
}
export function attachCharizard(model,clips,T){
 const bank=new Map(clips.map(c=>[c.name,c]));
 if(!COMPACT.keep.every(n=>bank.has(n)&&Number.isFinite(bank.get(n).duration)&&bank.get(n).duration>0))throw Error('Clips Charizard incompletos');
 // Original GLB contains seven skins; count unique bone objects, not just first skin.
 const bones=new Set();model.traverse(o=>{if(o.isSkinnedMesh)for(const b of o.skeleton.bones)bones.add(b)});
 if(bones.size<99)throw Error('Esqueleto Charizard incompatível');
 const mixer=new T.AnimationMixer(model),actions=new Map();
 for(const [name,clip] of bank){const a=mixer.clipAction(clip);a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;a.play();a.enabled=true;a.paused=true;a.setEffectiveWeight(0);actions.set(name,a);}
 return {mixer,bank,actions,key:null,previous:null,age:0,lastTime:0,fade:0};
}
export function poseCharizard(s,mode,dt,m={}){
 const elapsed=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
 const key=mode+'|'+(['rush','attack','wind','strike'].includes(mode)?(m.attackName||'')+'|'+(m.style||0):'');
 if(s.key!==key||m.reset){s.key=key;s.age=0;}else{s.age+=elapsed;}
 const clip=charizardClip(mode,m,s.age);
 if(s.current!==clip.name||m.reset){s.previous=s.current;s.previousTime=s.lastTime;s.fade=0;s.current=clip.name;}else s.fade+=elapsed;
 const length=s.bank.get(clip.name).duration;
 s.lastTime=clip.loop?s.age%length:Math.min(length-1e-5,clip.phase*length);
 const mix=s.previous&&s.previous!==s.current?clamp(s.fade/.14):1;
 for(const [name,a] of s.actions){a.enabled=true;a.setEffectiveWeight(name===s.current?mix:name===s.previous?1-mix:0);}
 s.actions.get(s.current).time=s.lastTime;
 if(s.previous&&s.previous!==s.current)s.actions.get(s.previous).time=s.previousTime;
 s.mixer.update(0);
 return {lean:mode==='run'?.12:0,roll:mode==='dodge'?.10*(m.side||1):0,lift:mode==='dodge'?Math.sin(clamp(m.dodgeProgress)*Math.PI)*.18:0,breath:0};
}

export async function loadCharizard(){return await loadLocal592Charizard()||await hostedModel(6,inspectCharizard);}
