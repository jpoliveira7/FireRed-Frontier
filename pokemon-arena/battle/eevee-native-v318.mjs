import {hostedModel} from './hosted-models-v592.mjs';
import {compactGLB,digestGLB,autoOptimizeEnabled} from './glb-optimize-v3119.mjs';
// Exact user-supplied GLB, stored on device only. No copyrighted model bytes in repository.
export const EEVEE_FILE='eevee-female.glb';
export const EEVEE_SHA='4ee96d8c97a0ab930bbccf7dbe5be53245ffd3c850adebe3a8655c0423f4822e';
export const EEVEE_CLIPS=Object.freeze(["Idle","Battle Ready","Look Around","Twitch Ears","Turn Right 90°","Turn Left 90°","Walk","Run","Forward Hop: Start","Forward Hop: Airborne","Forward Hop: Settle","Jump: Takeoff","Jump: Rising Loop","Jump: Start Descent","Jump: Falling Loop","Jump: Landing","Sit Down","Sit","Stand Up","Lie Down to Sleep","Sleep","Wake Up","Eat: Start","Eat","Eat: End","Eat from the Ground: Start","Eat from the Ground","Eat from the Ground: End","Cry","Shake Off","Lunging Attack","Leaping Attack","Ranged Attack","Sustained Ranged Attack: Start","Sustained Ranged Attack","Sustained Ranged Attack: End","Recoil (Short)","Recoil (Long)","Stun: Start","Stunned","Recover from Stun","Collapse","Downed","Get Up","Happy Hop","Perk Up","Turn Away in Dislike","Blink","Mouth Expression Test","Tread Water","Look Around (Water)","Turn Right 90° (Water)","Turn Left 90° (Water)","Swim","Swim Fast","Forward Hop (Water): Start","Forward Hop (Water): Airborne","Forward Hop (Water): Settle","Jump (Water): Takeoff","Jump (Water): Rising Loop","Jump (Water): Start Descent","Jump (Water): Falling Loop","Jump (Water): Landing","Cry (Water)","Lunging Attack (Water)","Sustained Ranged Attack (Water): Start","Sustained Ranged Attack (Water)","Sustained Ranged Attack (Water): End","Recoil (Short, Water)","Recoil (Long, Water)","Stun (Water): Start","Stunned (Water)","Recover from Stun (Water)","Collapse (Water)","Downed (Water)","Recover from Collapse (Water)","Perk Up (Water)"]);
const COMPACT={size:3944124,sha:'3c44989dd289edfa198d91beaf97034171f19239756c81d446c5126bda4fed32',keep:[0,1,6,7,8,9,10,11,12,14,15,30,31,32,33,34,35,36,37,38,39,40,41,42,44,47,48,70,71,72].map(i=>EEVEE_CLIPS[i])};
export async function inspectEevee(bytes){
 if(bytes instanceof ArrayBuffer&&bytes.byteLength===COMPACT.size){if(await digestGLB(bytes)!==COMPACT.sha)throw Error('GLB compacto inválido.');return {bytes:bytes.byteLength,clips:COMPACT.keep.length,joints:81};}
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength!==9219588)throw Error('Seleciona eevee-female.glb completo (9,22 MB).');
 const v=new DataView(bytes),n=v.getUint32(12,true);
 if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==bytes.byteLength||v.getUint32(16,true)!==0x4e4f534a||n+28>bytes.byteLength)throw Error('GLB inválido.');
 const d=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,n))),bin=v.getUint32(20+n,true);
 if(v.getUint32(24+n,true)!==0x004e4942||28+n+bin!==bytes.byteLength||d.buffers?.[0]?.byteLength>bin||d.bufferViews?.some(b=>(b.byteOffset||0)+b.byteLength>bin))throw Error('GLB incompleto.');
 if(d.skins?.[0]?.name!=='pm0133_01_00'||new Set(d.skins.flatMap(s=>s.joints)).size!==81||d.animations?.length!==77||!EEVEE_CLIPS.every(name=>d.animations.some(a=>a.name===name)))throw Error('Modelo Eevee incompatível.');
 if(!globalThis.crypto?.subtle)throw Error('Importação requer HTTPS.');
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(sha!==EEVEE_SHA)throw Error('O GLB não corresponde ao ficheiro original.');
 return {bytes:bytes.byteLength,clips:77,joints:81};
}
const DB='arena-local-eevee-v318',STORE='models',KEY='eevee-133-female';
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{r.result.createObjectStore(STORE)};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Armazenamento ocupado.'));});}
async function request(mode,fn){const db=await openDB();try{return await new Promise((resolve,reject)=>{let value;const tx=db.transaction(STORE,mode),r=fn(tx.objectStore(STORE));r.onsuccess=()=>{value=r.result};r.onerror=()=>reject(r.error);tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Operação cancelada.'));});}finally{db.close();}}
export async function saveEevee(file){let bytes=await file.arrayBuffer(),info=await inspectEevee(bytes);if(autoOptimizeEnabled()&&bytes.byteLength!==COMPACT.size){try{const out=compactGLB(bytes,COMPACT.keep),report=await inspectEevee(out);bytes=out;info=report;}catch(e){console.warn('Original preservado:',e);}}await request('readwrite',s=>s.put(bytes,KEY));return info;}
async function loadLocal592Eevee(){try{const bytes=await request('readonly',s=>s.get(KEY));if(!bytes)return null;await inspectEevee(bytes);return bytes;}catch(e){console.warn('Eevee local indisponível',e);return null;}}
export async function optimizeEevee(){const bytes=await request('readonly',s=>s.get(KEY));if(!bytes)return null;await inspectEevee(bytes);if(bytes.byteLength===COMPACT.size)return {before:bytes.byteLength,after:bytes.byteLength};const out=compactGLB(bytes,COMPACT.keep);await inspectEevee(out);await request('readwrite',s=>s.put(out,KEY));return {before:bytes.byteLength,after:out.byteLength};}
export async function clearEevee(){await request('readwrite',s=>s.delete(KEY));}

const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
const phase=(m,age,duration)=>clamp(Number.isFinite(m.ap)?m.ap:age/duration);
const shot=(name,phase)=>({name,phase:clamp(phase)});
const loop=name=>({name,loop:true});
export function eeveeClip(mode,m={},age=0){
 const kind=m.kind||'',name=String(m.attackName||'').toLowerCase(),p=phase(m,age,1);
 if(mode==='intro')return age<.22?shot('Forward Hop: Start',age/.22):age<.6?shot('Forward Hop: Airborne',(age-.22)/.38):shot('Forward Hop: Settle',(age-.6)/.6);
 if(mode==='win')return loop('Happy Hop');
 if(mode==='faint'||mode==='ko')return age<1?shot('Collapse',age):loop('Downed');
 if(mode==='hit')return shot(m.hpRatio<.2?'Recoil (Long)':'Recoil (Short)',m.hitProgress??age/.6);
 if(mode==='dodge'){const d=clamp(m.dodgeProgress??age/.7);return d<.16?shot('Forward Hop: Start',d/.16):d<.72?shot('Forward Hop: Airborne',(d-.16)/.56):shot('Forward Hop: Settle',(d-.72)/.28);}
 if(mode==='jump')return age<.14?shot('Jump: Takeoff',age/.14):age<.5?loop('Jump: Rising Loop'):age<.8?loop('Jump: Falling Loop'):shot('Jump: Landing',(age-.8)/.3);
 if(mode==='charge'||mode==='guard')return loop('Battle Ready');
 if(['rush','attack','wind','strike'].includes(mode)){
  if(mode==='rush'||['basic','rush','melee','lunge'].includes(kind)||/investida|rápido|recurso/.test(name))return shot(m.style%2?'Leaping Attack':'Lunging Attack',p);
  if(kind==='super')return p<.3?shot('Sustained Ranged Attack: Start',p/.3):p<.76?shot('Sustained Ranged Attack',(p-.3)/.46):shot('Sustained Ranged Attack: End',(p-.76)/.24);
  return shot('Ranged Attack',p);
 }
 if(mode==='run'||mode==='move'||m.speed>.35)return loop(m.speed>2?'Run':'Walk');
 return loop(m.alert?'Battle Ready':'Idle');
}
export function attachEevee(model,clips,T){
 const bank=new Map();
 for(const clip of clips){
  // World motion belongs to the battle engine.
  // Remove only origin horizontal root motion, preserving the original vertical/limb tracks.
  const clean=clip;
  for(const track of clean.tracks)if(/(?:^|\.)origin\.position$/i.test(track.name)){
   const size=track.getValueSize();if(size===3)for(let i=0;i<track.values.length;i+=3){track.values[i]=0;track.values[i+2]=0;}
  }
  bank.set(clean.name,clean);
 }
 if(!COMPACT.keep.every(n=>bank.has(n)&&Number.isFinite(bank.get(n).duration)&&bank.get(n).duration>0))throw Error('Clips Eevee incompletos');
 const bones=new Set();model.traverse(o=>{if(o.isSkinnedMesh)for(const b of o.skeleton.bones)bones.add(b)});
 if(bones.size!==81)throw Error('Esqueleto Eevee incompatível');
 return {mixer:new T.AnimationMixer(model),T,bank,actions:new Map(),key:null,previous:null,age:0,clipAge:0,lastTime:0,fade:0,air:false,lift:0};
}
function activate(s,name){
 let a=s.actions.get(name);
 if(!a){a=s.mixer.clipAction(s.bank.get(name));a.setLoop(s.T.LoopOnce,1);a.clampWhenFinished=true;s.actions.set(name,a);}
 a.play();a.enabled=true;a.paused=true;return a;
}
export function poseEevee(s,mode,dt,m={}){
 const elapsed=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
 const key=mode+'|'+(['rush','attack','wind','strike'].includes(mode)?(m.attackName||'')+'|'+(m.style||0):'');
 if(s.key!==key||m.reset){s.key=key;s.age=0;}else s.age+=elapsed;
 const clip=eeveeClip(mode,m,s.age),changed=s.current!==clip.name;
 if(changed||m.reset){
  if(s.previous&&s.previous!==s.current&&s.previous!==clip.name)s.actions.get(s.previous)?.stop();
  s.previous=s.current;s.previousTime=s.lastTime;s.fade=0;s.clipAge=0;s.current=clip.name;
 }else{s.fade+=elapsed;s.clipAge+=elapsed;}
 const length=s.bank.get(clip.name).duration;
 s.lastTime=clip.loop?s.clipAge%length:Math.min(length-1e-5,clip.phase*length);
 const mix=s.previous&&s.previous!==s.current?clamp(s.fade/.14):1;
 const a=activate(s,s.current);a.setEffectiveWeight(mix);a.time=s.lastTime;
 if(s.previous&&s.previous!==s.current){
  const old=s.actions.get(s.previous);
  if(mix<1){old.setEffectiveWeight(1-mix);old.time=s.previousTime;}
  else{old.stop();s.previous=null;}
 }
 s.mixer.update(0);
 const hop=mode==='dodge'?Math.sin(clamp(m.dodgeProgress??s.age/.7)*Math.PI)*.14:mode==='jump'?Math.sin(clamp(s.age/1.1)*Math.PI)*.35:0;
 return {lean:0,roll:0,lift:hop,breath:0};
}

export async function loadEevee(){return await loadLocal592Eevee()||await hostedModel(133,inspectEevee);}
