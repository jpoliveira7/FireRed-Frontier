import {hostedModel} from './hosted-models-v592.mjs';
import {compactGLB,digestGLB,autoOptimizeEnabled} from './glb-optimize-v3119.mjs';
// Exact user-supplied GLB, stored on device only. No copyrighted model bytes in repository.
export const DRATINI_FILE='dratini.glb';
export const DRATINI_SHA='e7205e0ed7444a4831843d40c86f06fae5677b86710e2ac970cb4e77634e670c';
export const DRATINI_CLIPS=Object.freeze(["Idle","Battle Idle","Idle - Looks Around","Idle - Flicks Tail","Turn Right 90°","Turn Left 90°","Walk","Dash","Hop - Takeoff","Hop - Midair","Hop - Landing","Jump - Takeoff","Jump - Rising","Jump - Start Falling","Jump - Falling","Jump - Land","Curl Up to Sleep","Sleep","Wake Up","Eat Upright - Start","Eat Upright - Chew","Eat Upright - Finish","Eat Low - Start","Eat Low - Chew","Eat Low - Finish","Cry","Shake Off","Close Attack - Headfirst Lunge","Close Attack - Tail Sweep","Ranged Attack - Coil and Thrust","Sustained Ranged Attack - Start","Sustained Ranged Attack - Hold","Sustained Ranged Attack - Finish","Hit Reaction - Short","Hit Reaction - Long","Enter Stun","Stunned","Recover from Stun","Faint","Fainted","Recover from Fainting","Happy Hop","Perks Up","Displeased - Shakes Head","Blink Reference Pose","Jaw Reference Pose","Swimming - Idle","Swimming - Flicks Tail","Swimming - Turn Right 90°","Swimming - Turn Left 90°","Swimming - Slow","Swimming - Fast","Swimming - Hop Takeoff","Swimming - Hop Midair","Swimming - Hop Landing","Swimming - Jump Takeoff","Swimming - Jump Rising","Swimming - Jump Start Falling","Swimming - Jump Falling","Swimming - Splashdown","Swimming - Cry","Swimming - Tail Spin Attack","Swimming - Sustained Ranged Attack Start","Swimming - Sustained Ranged Attack Hold","Swimming - Sustained Ranged Attack Finish","Swimming - Hit Reaction Short","Swimming - Hit Reaction Long","Swimming - Enter Stun","Swimming - Stunned","Swimming - Recover from Stun","Swimming - Faint","Swimming - Fainted","Swimming - Recover from Fainting","Swimming - Perks Up"]);
const COMPACT={size:2106748,sha:'bb82615fcad5fbdc44bb2c565930848aaaef923a4c25789b6ffe6a1b49900879',keep:[0,1,6,7,8,9,10,11,12,14,15,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,44,67,68,69,72].map(i=>DRATINI_CLIPS[i])};
export async function inspectDratini(bytes){
 if(bytes instanceof ArrayBuffer&&bytes.byteLength===COMPACT.size){if(await digestGLB(bytes)!==COMPACT.sha)throw Error('GLB compacto inválido.');return {bytes:bytes.byteLength,clips:COMPACT.keep.length,joints:39};}
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength!==4720464)throw Error('Seleciona dratini.glb completo (4,72 MB).');
 const v=new DataView(bytes),n=v.getUint32(12,true);
 if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==bytes.byteLength||v.getUint32(16,true)!==0x4e4f534a||n+28>bytes.byteLength)throw Error('GLB inválido.');
 const d=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,n))),bin=v.getUint32(20+n,true);
 if(v.getUint32(24+n,true)!==0x004e4942||28+n+bin!==bytes.byteLength||d.buffers?.[0]?.byteLength>bin||d.bufferViews?.some(b=>(b.byteOffset||0)+b.byteLength>bin))throw Error('GLB incompleto.');
 if(d.skins?.[0]?.name!=='pm0147_00_00'||new Set(d.skins.flatMap(s=>s.joints)).size!==39||d.animations?.length!==74||!DRATINI_CLIPS.every(name=>d.animations.some(a=>a.name===name)))throw Error('Modelo Dratini incompatível.');
 if(!globalThis.crypto?.subtle)throw Error('Importação requer HTTPS.');
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(sha!==DRATINI_SHA)throw Error('O GLB não corresponde ao ficheiro original.');
 return {bytes:bytes.byteLength,clips:74,joints:39};
}
const DB='arena-local-dratini-v319',STORE='models',KEY='dratini-147-normal';
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{r.result.createObjectStore(STORE)};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Armazenamento ocupado.'));});}
async function request(mode,fn){const db=await openDB();try{return await new Promise((resolve,reject)=>{let value;const tx=db.transaction(STORE,mode),r=fn(tx.objectStore(STORE));r.onsuccess=()=>{value=r.result};r.onerror=()=>reject(r.error);tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Operação cancelada.'));});}finally{db.close();}}
export async function saveDratini(file){let bytes=await file.arrayBuffer(),info=await inspectDratini(bytes);if(autoOptimizeEnabled()&&bytes.byteLength!==COMPACT.size){try{const out=compactGLB(bytes,COMPACT.keep),report=await inspectDratini(out);bytes=out;info=report;}catch(e){console.warn('Original preservado:',e);}}await request('readwrite',s=>s.put(bytes,KEY));return info;}
async function loadLocal592Dratini(){try{const bytes=await request('readonly',s=>s.get(KEY));if(!bytes)return null;await inspectDratini(bytes);return bytes;}catch(e){console.warn('Dratini local indisponível',e);return null;}}
export async function optimizeDratini(){const bytes=await request('readonly',s=>s.get(KEY));if(!bytes)return null;await inspectDratini(bytes);if(bytes.byteLength===COMPACT.size)return {before:bytes.byteLength,after:bytes.byteLength};const out=compactGLB(bytes,COMPACT.keep);await inspectDratini(out);await request('readwrite',s=>s.put(out,KEY));return {before:bytes.byteLength,after:out.byteLength};}
export async function clearDratini(){await request('readwrite',s=>s.delete(KEY));}

const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
const phase=(m,age,duration)=>clamp(Number.isFinite(m.ap)?m.ap:age/duration);
const shot=(name,phase)=>({name,phase:clamp(phase)});
const loop=name=>({name,loop:true});
export function dratiniClip(mode,m={},age=0){
 const kind=m.kind||'',name=String(m.attackName||'').toLowerCase(),p=phase(m,age,1);
 if(mode==='intro')return age<.22?shot('Hop - Takeoff',age/.22):age<.6?shot('Hop - Midair',(age-.22)/.38):shot('Hop - Landing',(age-.6)/.6);
 if(mode==='win')return loop('Happy Hop');
 if(mode==='faint'||mode==='ko')return age<1?shot('Faint',age):loop('Fainted');
 if(mode==='hit')return shot(m.hpRatio<.2?'Hit Reaction - Long':'Hit Reaction - Short',m.hitProgress??age/.6);
 if(mode==='dodge'){const d=clamp(m.dodgeProgress??age/.7);return d<.16?shot('Hop - Takeoff',d/.16):d<.72?shot('Hop - Midair',(d-.16)/.56):shot('Hop - Landing',(d-.72)/.28);}
 if(mode==='jump')return age<.14?shot('Jump - Takeoff',age/.14):age<.5?loop('Jump - Rising'):age<.8?loop('Jump - Falling'):shot('Jump - Land',(age-.8)/.3);
 if(mode==='charge'||mode==='guard')return loop('Battle Idle');
 if(['rush','attack','wind','strike'].includes(mode)){
  if(mode==='rush'||['basic','rush','melee','lunge'].includes(kind)||/investida|rápido|recurso/.test(name))return shot(m.style%2?'Close Attack - Tail Sweep':'Close Attack - Headfirst Lunge',p);
  if(kind==='super')return p<.3?shot('Sustained Ranged Attack - Start',p/.3):p<.76?shot('Sustained Ranged Attack - Hold',(p-.3)/.46):shot('Sustained Ranged Attack - Finish',(p-.76)/.24);
  return shot('Ranged Attack - Coil and Thrust',p);
 }
 if(mode==='run'||mode==='move'||m.speed>.35)return loop(m.speed>2?'Dash':'Walk');
 return loop(m.alert?'Battle Idle':'Idle');
}
export function attachDratini(model,clips,T){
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
 if(!COMPACT.keep.every(n=>bank.has(n)&&Number.isFinite(bank.get(n).duration)&&bank.get(n).duration>0))throw Error('Clips Dratini incompletos');
 const bones=new Set();model.traverse(o=>{if(o.isSkinnedMesh)for(const b of o.skeleton.bones)bones.add(b)});
 if(bones.size!==39)throw Error('Esqueleto Dratini incompatível');
 return {mixer:new T.AnimationMixer(model),T,bank,actions:new Map(),key:null,previous:null,age:0,clipAge:0,lastTime:0,fade:0,air:false,lift:0};
}
function activate(s,name){
 let a=s.actions.get(name);
 if(!a){a=s.mixer.clipAction(s.bank.get(name));a.setLoop(s.T.LoopOnce,1);a.clampWhenFinished=true;s.actions.set(name,a);}
 a.play();a.enabled=true;a.paused=true;return a;
}
export function poseDratini(s,mode,dt,m={}){
 const elapsed=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
 const key=mode+'|'+(['rush','attack','wind','strike'].includes(mode)?(m.attackName||'')+'|'+(m.style||0):'');
 if(s.key!==key||m.reset){s.key=key;s.age=0;}else s.age+=elapsed;
 const clip=dratiniClip(mode,m,s.age),changed=s.current!==clip.name;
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

export async function loadDratini(){return await loadLocal592Dratini()||await hostedModel(147,inspectDratini);}
