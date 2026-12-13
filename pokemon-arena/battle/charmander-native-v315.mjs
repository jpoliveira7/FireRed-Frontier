import {hostedModel} from './hosted-models-v592.mjs';
import {compactGLB,digestGLB,autoOptimizeEnabled} from './glb-optimize-v3119.mjs';
// Exact user-supplied GLB, stored on device only. No copyrighted model bytes in repository.
export const CHARMANDER_FILE='charmander-shiny.glb';
export const CHARMANDER_SHA='e27848653ce0b4e6afb5f8697919fdd24ff649ac253753960e3ca0c308c0ecce';
export const CHARMANDER_CLIPS=Object.freeze(["Idle","Battle Ready","Grin and Sway","Look Aside","Turn Right 90°","Turn Left 90°","Walk","Run","Forward Hop: Start","Forward Hop: Airborne","Forward Hop: Settle","Jump: Takeoff","Jump: Rising Loop","Jump: Start Descent","Jump: Falling Loop","Jump: Landing","Sit Down","Sit","Stand Up","Yawn and Lie Down","Sleep","Wake Up","Eat: Start","Eat","Eat: End","Pick Up and Eat: Start","Pick Up and Eat","Pick Up and Eat: End","Roar","Shake Off","Lunging Strike","Spinning Tail Sweep","Low Ranged Attack","Sustained Breath Attack: Start","Sustained Breath Attack","Sustained Breath Attack: End","Recoil (Short)","Recoil (Long)","Stun: Start","Stunned","Recover from Stun","Collapse","Downed","Get Up","Happy Hops","Lean In","Shake Head in Dislike","Blink","Jaw Motion","08201 loop01 loop"]);
const COMPACT={size:3548260,sha:'cda9cfe3bd136265992ac1c3e0de4bcc657ed18d41113ac2ddf7ca034d44d521',keep:[0,1,6,7,8,9,10,11,12,14,15,28,30,31,32,33,34,35,36,37,38,39,40,41,42,44,47].map(i=>CHARMANDER_CLIPS[i])};
export async function inspectCharmander(bytes){
 if(bytes instanceof ArrayBuffer&&bytes.byteLength===COMPACT.size){if(await digestGLB(bytes)!==COMPACT.sha)throw Error('GLB compacto inválido.');return {bytes:bytes.byteLength,clips:COMPACT.keep.length,joints:68};}
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength!==6779452)throw Error('Seleciona charmander-shiny.glb completo (6,78 MB).');
 const v=new DataView(bytes),n=v.getUint32(12,true);
 if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==bytes.byteLength||v.getUint32(16,true)!==0x4e4f534a||n+28>bytes.byteLength)throw Error('GLB inválido.');
 const d=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,n))),bin=v.getUint32(20+n,true);
 if(v.getUint32(24+n,true)!==0x004e4942||28+n+bin!==bytes.byteLength||d.buffers?.[0]?.byteLength>bin||d.bufferViews?.some(b=>(b.byteOffset||0)+b.byteLength>bin))throw Error('GLB incompleto.');
 if(d.skins?.[0]?.name!=='pm0004_00_00'||new Set(d.skins.flatMap(s=>s.joints)).size!==68||d.animations?.length!==50||!CHARMANDER_CLIPS.every(name=>d.animations.some(a=>a.name===name)))throw Error('Modelo Charmander incompatível.');
 if(!globalThis.crypto?.subtle)throw Error('Importação requer HTTPS.');
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(sha!==CHARMANDER_SHA)throw Error('O GLB não corresponde ao ficheiro original.');
 return {bytes:bytes.byteLength,clips:50,joints:68};
}
const DB='arena-local-charmander-v315',STORE='models',KEY='charmander-4-shiny';
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{r.result.createObjectStore(STORE)};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Armazenamento ocupado.'));});}
async function request(mode,fn){const db=await openDB();try{return await new Promise((resolve,reject)=>{let value;const tx=db.transaction(STORE,mode),r=fn(tx.objectStore(STORE));r.onsuccess=()=>{value=r.result};r.onerror=()=>reject(r.error);tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Operação cancelada.'));});}finally{db.close();}}
export async function saveCharmander(file){let bytes=await file.arrayBuffer(),info=await inspectCharmander(bytes);if(autoOptimizeEnabled()&&bytes.byteLength!==COMPACT.size){try{const out=compactGLB(bytes,COMPACT.keep),report=await inspectCharmander(out);bytes=out;info=report;}catch(e){console.warn('Original preservado:',e);}}await request('readwrite',s=>s.put(bytes,KEY));return info;}
async function loadLocal592Charmander(){try{const bytes=await request('readonly',s=>s.get(KEY));if(!bytes)return null;await inspectCharmander(bytes);return bytes;}catch(e){console.warn('Charmander local indisponível',e);return null;}}
export async function optimizeCharmander(){const bytes=await request('readonly',s=>s.get(KEY));if(!bytes)return null;await inspectCharmander(bytes);if(bytes.byteLength===COMPACT.size)return {before:bytes.byteLength,after:bytes.byteLength};const out=compactGLB(bytes,COMPACT.keep);await inspectCharmander(out);await request('readwrite',s=>s.put(out,KEY));return {before:bytes.byteLength,after:out.byteLength};}
export async function clearCharmander(){await request('readwrite',s=>s.delete(KEY));}

const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
const phase=(m,age,duration)=>clamp(Number.isFinite(m.ap)?m.ap:age/duration);
const shot=(name,phase)=>({name,phase:clamp(phase)});
const loop=name=>({name,loop:true});
export function charmanderClip(mode,m={},age=0){
 const kind=m.kind||'',name=String(m.attackName||'').toLowerCase(),p=phase(m,age,1);
 if(mode==='intro')return shot('Roar',age/1.2);
 if(mode==='win')return loop('Happy Hops');
 if(mode==='faint'||mode==='ko')return age<1?shot('Collapse',age):loop('Downed');
 if(mode==='hit')return shot(m.hpRatio<.2?'Recoil (Long)':'Recoil (Short)',m.hitProgress??age/.6);
 if(mode==='dodge'){const d=clamp(m.dodgeProgress??age/.7);return d<.15?shot('Forward Hop: Start',d/.15):d<.7?shot('Forward Hop: Airborne',(d-.15)/.55):shot('Forward Hop: Settle',(d-.7)/.3);}
 if(mode==='jump')return age<.14?shot('Jump: Takeoff',age/.14):age<.5?loop('Jump: Rising Loop'):age<.8?loop('Jump: Falling Loop'):shot('Jump: Landing',(age-.8)/.3);
 if(mode==='charge'||mode==='guard')return loop('Battle Ready');
 if(['rush','attack','wind','strike'].includes(mode)){
  if(mode==='rush'||['basic','rush','melee'].includes(kind))return shot((m.style%2||/tail|cauda/.test(name))?'Spinning Tail Sweep':'Lunging Strike',p);
  if(kind==='super'||/flame|fire|fogo|chama/.test(name))return p<.3?shot('Sustained Breath Attack: Start',p/.3):p<.76?shot('Sustained Breath Attack',(p-.3)/.46):shot('Sustained Breath Attack: End',(p-.76)/.24);
  return shot('Low Ranged Attack',p);
 }
 if(mode==='run'||mode==='move'||m.speed>.35)return loop(m.speed>2?'Run':'Walk');
 return loop(m.alert?'Battle Ready':'Idle');
}
export function attachCharmander(model,clips,T){
 const bank=new Map();
 for(const clip of clips){
  // The file animates origin.position by up to 4.2 units. World motion belongs to the battle engine.
  // Remove only origin horizontal root motion, preserving the original vertical/limb tracks.
  const clean=clip;
  for(const track of clean.tracks)if(/(?:^|\.)origin\.position$/i.test(track.name)){
   const size=track.getValueSize();if(size===3)for(let i=0;i<track.values.length;i+=3){track.values[i]=0;track.values[i+2]=0;}
  }
  bank.set(clean.name,clean);
 }
 if(!COMPACT.keep.every(n=>bank.has(n)&&Number.isFinite(bank.get(n).duration)&&bank.get(n).duration>0))throw Error('Clips Charmander incompletos');
 const bones=new Set();model.traverse(o=>{if(o.isSkinnedMesh)for(const b of o.skeleton.bones)bones.add(b)});
 if(bones.size!==68)throw Error('Esqueleto Charmander incompatível');
 return {mixer:new T.AnimationMixer(model),T,bank,actions:new Map(),key:null,previous:null,age:0,clipAge:0,lastTime:0,fade:0,air:false,lift:0};
}
function activate(s,name){
 let a=s.actions.get(name);
 if(!a){a=s.mixer.clipAction(s.bank.get(name));a.setLoop(s.T.LoopOnce,1);a.clampWhenFinished=true;s.actions.set(name,a);}
 a.play();a.enabled=true;a.paused=true;return a;
}
export function poseCharmander(s,mode,dt,m={}){
 const elapsed=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
 const key=mode+'|'+(['rush','attack','wind','strike'].includes(mode)?(m.attackName||'')+'|'+(m.style||0):'');
 if(s.key!==key||m.reset){s.key=key;s.age=0;}else s.age+=elapsed;
 const clip=charmanderClip(mode,m,s.age),changed=s.current!==clip.name;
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

export async function loadCharmander(){return await loadLocal592Charmander()||await hostedModel(4,inspectCharmander);}
