import {hostedModel} from './hosted-models-v592.mjs';
import {compactGLB,digestGLB,autoOptimizeEnabled} from './glb-optimize-v3119.mjs';
// Exact user-supplied GLB, stored on device only. No copyrighted model bytes in repository.
export const LUCARIO_FILE='lucario-shiny.glb';
export const LUCARIO_SHA='f6b161bf6ce1dd036a8395762415fa606871d05256befcfb6de689a728d0329f';
export const LUCARIO_CLIPS=Object.freeze(["Idle","Battle Idle","Idle - Looks Around","Idle - Shifts Stance","Turn Right 90°","Turn Left 90°","Walk","Run","Hop - Takeoff","Hop - Midair","Hop - Landing","Jump - Takeoff","Jump - Rising","Jump - Start Falling","Jump - Falling","Jump - Land","Rest - Settle","Rest - Holding Pose","Rest - Stand Up","Fall Asleep","Sleep","Wake Up","Eat 1 - Start","Eat 1 - Chew","Eat 1 - Finish","Eat 2 - Start","Eat 2 - Chew","Eat 2 - Finish","Cry","Shake Off","Close Attack - Punch","Close Attack - Jumping Strike","Ranged Attack - Arm Thrust","Ranged Attack - Windup","Ranged Attack - Loop","Ranged Attack - Recover","Hit Reaction - Short","Hit Reaction - Long","Enter Stun","Stunned","Recover from Stun","Faint","Fainted","Recover from Fainting","Cheer","Notice","Displeased","08000 eye01","08100 mouth01"]);
const COMPACT={size:7323328,sha:'06857101a99634f179175ff89480291223fabaf0b6ca7f7b878e179cadccaf89',keep:[0,1,6,7,8,9,10,11,12,14,15,28,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,47,48].map(i=>LUCARIO_CLIPS[i])};
export async function inspectLucario(bytes){
 if(bytes instanceof ArrayBuffer&&bytes.byteLength===COMPACT.size){if(await digestGLB(bytes)!==COMPACT.sha)throw Error('GLB compacto inválido.');return {bytes:bytes.byteLength,clips:COMPACT.keep.length,joints:83};}
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength!==10427584)throw Error('Seleciona lucario-shiny.glb completo (10,43 MB).');
 const v=new DataView(bytes),n=v.getUint32(12,true);
 if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==bytes.byteLength||v.getUint32(16,true)!==0x4e4f534a||n+28>bytes.byteLength)throw Error('GLB inválido.');
 const d=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,n))),bin=v.getUint32(20+n,true);
 if(v.getUint32(24+n,true)!==0x004e4942||28+n+bin!==bytes.byteLength||d.buffers?.[0]?.byteLength>bin||d.bufferViews?.some(b=>(b.byteOffset||0)+b.byteLength>bin))throw Error('GLB incompleto.');
 if(d.skins?.[0]?.name!=='pm0448_00_00'||new Set(d.skins.flatMap(s=>s.joints)).size!==83||d.animations?.length!==49||!LUCARIO_CLIPS.every(name=>d.animations.some(a=>a.name===name)))throw Error('Modelo Lucario incompatível.');
 if(!globalThis.crypto?.subtle)throw Error('Importação requer HTTPS.');
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(sha!==LUCARIO_SHA)throw Error('O GLB não corresponde ao ficheiro original.');
 return {bytes:bytes.byteLength,clips:49,joints:83};
}
const DB='arena-local-lucario-v3118',STORE='models',KEY='lucario-448-shiny';
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{r.result.createObjectStore(STORE)};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Armazenamento ocupado.'));});}
async function request(mode,fn){const db=await openDB();try{return await new Promise((resolve,reject)=>{let value;const tx=db.transaction(STORE,mode),r=fn(tx.objectStore(STORE));r.onsuccess=()=>{value=r.result};r.onerror=()=>reject(r.error);tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Operação cancelada.'));});}finally{db.close();}}
export async function saveLucario(file){let bytes=await file.arrayBuffer(),info=await inspectLucario(bytes);if(autoOptimizeEnabled()&&bytes.byteLength!==COMPACT.size){try{const out=compactGLB(bytes,COMPACT.keep),report=await inspectLucario(out);bytes=out;info=report;}catch(e){console.warn('Original preservado:',e);}}await request('readwrite',s=>s.put(bytes,KEY));return info;}
async function loadLocal592Lucario(){try{const bytes=await request('readonly',s=>s.get(KEY));if(!bytes)return null;await inspectLucario(bytes);return bytes;}catch(e){console.warn('Lucario local indisponível',e);return null;}}
export async function optimizeLucario(){const bytes=await request('readonly',s=>s.get(KEY));if(!bytes)return null;await inspectLucario(bytes);if(bytes.byteLength===COMPACT.size)return {before:bytes.byteLength,after:bytes.byteLength};const out=compactGLB(bytes,COMPACT.keep);await inspectLucario(out);await request('readwrite',s=>s.put(out,KEY));return {before:bytes.byteLength,after:out.byteLength};}
export async function clearLucario(){await request('readwrite',s=>s.delete(KEY));}

const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
const phase=(m,age,duration)=>clamp(Number.isFinite(m.ap)?m.ap:age/duration);
const shot=(name,phase)=>({name,phase:clamp(phase)});
const loop=name=>({name,loop:true});
export function lucarioClip(mode,m={},age=0){
 const kind=m.kind||'',p=phase(m,age,1);
 if(mode==='intro')return shot('Cry',age/1.1);
 if(mode==='win')return loop('Cheer');
 if(mode==='faint'||mode==='ko')return age<1?shot('Faint',age):loop('Fainted');
 if(mode==='hit')return shot(m.hpRatio<.2?'Hit Reaction - Long':'Hit Reaction - Short',m.hitProgress??age/.6);
 if(mode==='dodge'){const d=clamp(m.dodgeProgress??age/.7);return d<.2?shot('Hop - Takeoff',d/.2):d<.72?shot('Hop - Midair',(d-.2)/.52):shot('Hop - Landing',(d-.72)/.28);}
 if(mode==='jump')return age<.14?shot('Jump - Takeoff',age/.14):age<.5?loop('Jump - Rising'):age<.8?loop('Jump - Falling'):shot('Jump - Land',(age-.8)/.3);
 if(mode==='charge'||mode==='guard')return loop('Battle Idle');
 if(['rush','attack','wind','strike'].includes(mode)){
  if(mode==='rush'||['basic','rush','melee','lunge'].includes(kind))return shot(m.style%2?'Close Attack - Jumping Strike':'Close Attack - Punch',p);
  if(kind==='super')return p<.3?shot('Ranged Attack - Windup',p/.3):p<.76?shot('Ranged Attack - Loop',(p-.3)/.46):shot('Ranged Attack - Recover',(p-.76)/.24);
  return shot('Ranged Attack - Arm Thrust',p);
 }
 if(mode==='run'||mode==='move'||m.speed>.35)return loop(m.speed>2?'Run':'Walk');
 return loop(m.alert?'Battle Idle':'Idle');
}
export function attachLucario(model,clips,T){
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
 if(!COMPACT.keep.every(n=>bank.has(n)&&Number.isFinite(bank.get(n).duration)&&bank.get(n).duration>0))throw Error('Clips Lucario incompletos');
 const bones=new Set();model.traverse(o=>{if(o.isSkinnedMesh)for(const b of o.skeleton.bones)bones.add(b)});
 if(bones.size!==83)throw Error('Esqueleto Lucario incompatível');
 return {mixer:new T.AnimationMixer(model),T,bank,actions:new Map(),key:null,previous:null,age:0,clipAge:0,lastTime:0,fade:0,air:false,lift:0};
}
function activate(s,name){
 let a=s.actions.get(name);
 if(!a){a=s.mixer.clipAction(s.bank.get(name));a.setLoop(s.T.LoopOnce,1);a.clampWhenFinished=true;s.actions.set(name,a);}
 a.play();a.enabled=true;a.paused=true;return a;
}
export function poseLucario(s,mode,dt,m={}){
 const elapsed=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
 const key=mode+'|'+(['rush','attack','wind','strike'].includes(mode)?(m.attackName||'')+'|'+(m.style||0):'');
 if(s.key!==key||m.reset){s.key=key;s.age=0;}else s.age+=elapsed;
 const clip=lucarioClip(mode,m,s.age),changed=s.current!==clip.name;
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

export async function loadLucario(){return await loadLocal592Lucario()||await hostedModel(448,inspectLucario);}
