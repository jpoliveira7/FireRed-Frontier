import {hostedModel} from './hosted-models-v592.mjs';
import {compactGLB,digestGLB,autoOptimizeEnabled} from './glb-optimize-v3119.mjs';
// Exact user-supplied GLB, stored on device only. No copyrighted model bytes in repository.
export const TYRANITAR_FILE='tyranitar.glb';
export const TYRANITAR_SHA='787775b0504bc0d723141e7f6715e6e3ba4223fcb483c7892135c20b0f281a7a';
export const TYRANITAR_CLIPS=Object.freeze(["Idle","Battle Idle","Idle - Nods and Lifts Tail","Idle - Looks Side to Side","Turn Right 90°","Turn Left 90°","Walk","Run","Hop - Takeoff","Hop - Midair","Hop - Landing","Jump - Takeoff","Jump - Rising","Jump - Start Falling","Jump - Falling","Jump - Land","Rest - Sit Down","Rest - Sitting","Rest - Stand Up","Yawn and Sit","Sleep","Wake Up","Eat - Start","Eat - Chew","Eat - Finish","Roar","Shake Off","Close Attack - Lunging Bite","Close Attack - Turning Sweep","Ranged Attack - Roaring Lunge","Sustained Ranged Attack - Start","Sustained Ranged Attack - Hold","Sustained Ranged Attack - Finish","Hit Reaction - Short","Hit Reaction - Long","Enter Stun","Stunned","Recover from Stun","Faint","Fainted","Recover from Fainting","Pleased - Rears and Calls","Perks Up","Displeased - Growls","Blink Reference Pose","Jaw Reference Pose"]);
const COMPACT={size:4320644,sha:'ebb520807ebd6fd1e25f52e9ca7a48e6afcf056bc9f327838af3db384a3e9581',keep:[0,1,6,7,8,9,10,11,12,14,15,25,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,44].map(i=>TYRANITAR_CLIPS[i])};
export async function inspectTyranitar(bytes){
 if(bytes instanceof ArrayBuffer&&bytes.byteLength===COMPACT.size){if(await digestGLB(bytes)!==COMPACT.sha)throw Error('GLB compacto inválido.');return {bytes:bytes.byteLength,clips:COMPACT.keep.length,joints:58};}
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength!==6534444)throw Error('Seleciona tyranitar.glb completo (6,53 MB).');
 const v=new DataView(bytes),n=v.getUint32(12,true);
 if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==bytes.byteLength||v.getUint32(16,true)!==0x4e4f534a||n+28>bytes.byteLength)throw Error('GLB inválido.');
 const d=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,n))),bin=v.getUint32(20+n,true);
 if(v.getUint32(24+n,true)!==0x004e4942||28+n+bin!==bytes.byteLength||d.buffers?.[0]?.byteLength>bin||d.bufferViews?.some(b=>(b.byteOffset||0)+b.byteLength>bin))throw Error('GLB incompleto.');
 if(d.skins?.[0]?.name!=='pm0248_00_00'||new Set(d.skins.flatMap(s=>s.joints)).size!==58||d.animations?.length!==46||!TYRANITAR_CLIPS.every(name=>d.animations.some(a=>a.name===name)))throw Error('Modelo Tyranitar incompatível.');
 if(!globalThis.crypto?.subtle)throw Error('Importação requer HTTPS.');
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(sha!==TYRANITAR_SHA)throw Error('O GLB não corresponde ao ficheiro original.');
 return {bytes:bytes.byteLength,clips:46,joints:58};
}
const DB='arena-local-tyranitar-v3115',STORE='models',KEY='tyranitar-248-normal';
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{r.result.createObjectStore(STORE)};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Armazenamento ocupado.'));});}
async function request(mode,fn){const db=await openDB();try{return await new Promise((resolve,reject)=>{let value;const tx=db.transaction(STORE,mode),r=fn(tx.objectStore(STORE));r.onsuccess=()=>{value=r.result};r.onerror=()=>reject(r.error);tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Operação cancelada.'));});}finally{db.close();}}
export async function saveTyranitar(file){let bytes=await file.arrayBuffer(),info=await inspectTyranitar(bytes);if(autoOptimizeEnabled()&&bytes.byteLength!==COMPACT.size){try{const out=compactGLB(bytes,COMPACT.keep),report=await inspectTyranitar(out);bytes=out;info=report;}catch(e){console.warn('Original preservado:',e);}}await request('readwrite',s=>s.put(bytes,KEY));return info;}
async function loadLocal592Tyranitar(){try{const bytes=await request('readonly',s=>s.get(KEY));if(!bytes)return null;await inspectTyranitar(bytes);return bytes;}catch(e){console.warn('Tyranitar local indisponível',e);return null;}}
export async function optimizeTyranitar(){const bytes=await request('readonly',s=>s.get(KEY));if(!bytes)return null;await inspectTyranitar(bytes);if(bytes.byteLength===COMPACT.size)return {before:bytes.byteLength,after:bytes.byteLength};const out=compactGLB(bytes,COMPACT.keep);await inspectTyranitar(out);await request('readwrite',s=>s.put(out,KEY));return {before:bytes.byteLength,after:out.byteLength};}
export async function clearTyranitar(){await request('readwrite',s=>s.delete(KEY));}

const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
const phase=(m,age,duration)=>clamp(Number.isFinite(m.ap)?m.ap:age/duration);
const shot=(name,phase)=>({name,phase:clamp(phase)});
const loop=name=>({name,loop:true});
export function tyranitarClip(mode,m={},age=0){
 const kind=m.kind||'',p=phase(m,age,1);
 if(mode==='intro')return shot('Roar',age/1.1);
 if(mode==='win')return loop('Pleased - Rears and Calls');
 if(mode==='faint'||mode==='ko')return age<1?shot('Faint',age):loop('Fainted');
 if(mode==='hit')return shot(m.hpRatio<.2?'Hit Reaction - Long':'Hit Reaction - Short',m.hitProgress??age/.6);
 if(mode==='dodge'){const d=clamp(m.dodgeProgress??age/.7);return d<.2?shot('Hop - Takeoff',d/.2):d<.72?shot('Hop - Midair',(d-.2)/.52):shot('Hop - Landing',(d-.72)/.28);}
 if(mode==='jump')return age<.14?shot('Jump - Takeoff',age/.14):age<.5?loop('Jump - Rising'):age<.8?loop('Jump - Falling'):shot('Jump - Land',(age-.8)/.3);
 if(mode==='charge'||mode==='guard')return loop('Battle Idle');
 if(['rush','attack','wind','strike'].includes(mode)){
  if(mode==='rush'||['basic','rush','melee','lunge'].includes(kind))return shot(m.style%2?'Close Attack - Turning Sweep':'Close Attack - Lunging Bite',p);
  if(kind==='super')return p<.3?shot('Sustained Ranged Attack - Start',p/.3):p<.76?shot('Sustained Ranged Attack - Hold',(p-.3)/.46):shot('Sustained Ranged Attack - Finish',(p-.76)/.24);
  return shot('Ranged Attack - Roaring Lunge',p);
 }
 if(mode==='run'||mode==='move'||m.speed>.35)return loop(m.speed>2?'Run':'Walk');
 return loop(m.alert?'Battle Idle':'Idle');
}
export function attachTyranitar(model,clips,T){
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
 if(!COMPACT.keep.every(n=>bank.has(n)&&Number.isFinite(bank.get(n).duration)&&bank.get(n).duration>0))throw Error('Clips Tyranitar incompletos');
 const bones=new Set();model.traverse(o=>{if(o.isSkinnedMesh)for(const b of o.skeleton.bones)bones.add(b)});
 if(bones.size!==58)throw Error('Esqueleto Tyranitar incompatível');
 return {mixer:new T.AnimationMixer(model),T,bank,actions:new Map(),key:null,previous:null,age:0,clipAge:0,lastTime:0,fade:0,air:false,lift:0};
}
function activate(s,name){
 let a=s.actions.get(name);
 if(!a){a=s.mixer.clipAction(s.bank.get(name));a.setLoop(s.T.LoopOnce,1);a.clampWhenFinished=true;s.actions.set(name,a);}
 a.play();a.enabled=true;a.paused=true;return a;
}
export function poseTyranitar(s,mode,dt,m={}){
 const elapsed=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
 const key=mode+'|'+(['rush','attack','wind','strike'].includes(mode)?(m.attackName||'')+'|'+(m.style||0):'');
 if(s.key!==key||m.reset){s.key=key;s.age=0;}else s.age+=elapsed;
 const clip=tyranitarClip(mode,m,s.age),changed=s.current!==clip.name;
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

export async function loadTyranitar(){return await loadLocal592Tyranitar()||await hostedModel(248,inspectTyranitar);}
