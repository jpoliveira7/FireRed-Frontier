import {hostedModel} from './hosted-models-v592.mjs';
import {compactGLB,digestGLB,autoOptimizeEnabled} from './glb-optimize-v3119.mjs';
// Exact user-supplied GLB, stored on device only. No copyrighted model bytes in repository.
export const MEWTWO_FILE='mewtwo.glb';
export const MEWTWO_SHA='ee019221b229ecf937b7119b004a2d419bf7bf844da69a6f9f57b16754bc6671';
export const MEWTWO_CLIPS=Object.freeze(["Idle","Battle Ready","Look Around","Flick Tail","Turn Right","Turn Left","Walk","Run","Begin Hop Step","Hop Step","Finish Hop Step","Take Off","Rising Loop","Begin Descent","Falling Loop","Land","Fall Asleep","Sleeping","Wake Up","Prepare to Eat","Eating","Finish Eating","Roar","Shake It Off","Lunging Strike","Spinning Tail Sweep","Ranged Palm Thrust","Start Sustained Ranged Attack","Sustained Ranged Attack","End Sustained Ranged Attack","Light Hit Reaction","Heavy Hit Reaction","Enter Stun","Stunned","Recover from Stun","Collapse","Downed","Get Up","Pleased","Take Notice","Annoyed Look Away","Blink (Face Only)","Mouth Movement (Face Only)","Hover Idle","Look Around (Airborne)","Turn Right (Airborne)","Turn Left (Airborne)","Hover Forward","Dash (Airborne)","Begin Hop Step (Airborne)","Hop Step (Airborne)","Finish Hop Step (Airborne)","Begin Ascent (Airborne)","Rising Loop (Airborne)","Begin Descent (Airborne)","Falling Loop (Airborne)","Landing Motion (Airborne)","Roar (Airborne)","Lunging Strike (Airborne)","Start Sustained Ranged Attack (Airborne)","Sustained Ranged Attack (Airborne)","End Sustained Ranged Attack (Airborne)","Light Hit Reaction (Airborne)","Heavy Hit Reaction (Airborne)","Enter Stun (Airborne)","Stunned (Airborne)","Recover from Stun (Airborne)","Collapse (Airborne)","Downed (Airborne)","Get Up (Airborne)","Take Notice (Airborne)"]);
const COMPACT={size:7519856,sha:'2b63bc9158dc2400f9010d52cf17ea651b6a44e6d6697e9e170de094d5652327',keep:[0,1,6,7,8,9,10,11,12,22,24,25,26,27,28,29,30,31,32,33,34,35,36,38,41,42,43,47,49,50,51,58,59,60,61,62,63,64,65,66,67,68].map(i=>MEWTWO_CLIPS[i])};
export async function inspectMewtwo(bytes){
 if(bytes instanceof ArrayBuffer&&bytes.byteLength===COMPACT.size){if(await digestGLB(bytes)!==COMPACT.sha)throw Error('GLB compacto inválido.');return {bytes:bytes.byteLength,clips:COMPACT.keep.length,joints:87};}
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength!==12545028)throw Error('Seleciona mewtwo.glb completo (12,55 MB).');
 const v=new DataView(bytes),n=v.getUint32(12,true);
 if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==bytes.byteLength||v.getUint32(16,true)!==0x4e4f534a||n+28>bytes.byteLength)throw Error('GLB inválido.');
 const d=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,n))),bin=v.getUint32(20+n,true);
 if(v.getUint32(24+n,true)!==0x004e4942||28+n+bin!==bytes.byteLength||d.buffers?.[0]?.byteLength>bin||d.bufferViews?.some(b=>(b.byteOffset||0)+b.byteLength>bin))throw Error('GLB incompleto.');
 if(d.skins?.[0]?.name!=='pm0150_00_00'||new Set(d.skins.flatMap(s=>s.joints)).size!==87||d.animations?.length!==71||!MEWTWO_CLIPS.every(name=>d.animations.some(a=>a.name===name)))throw Error('Modelo Mewtwo incompatível.');
 if(!globalThis.crypto?.subtle)throw Error('Importação requer HTTPS.');
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(sha!==MEWTWO_SHA)throw Error('O GLB não corresponde ao ficheiro original.');
 return {bytes:bytes.byteLength,clips:71,joints:87};
}
const DB='arena-local-mewtwo-v314',STORE='models',KEY='mewtwo-150';
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{r.result.createObjectStore(STORE)};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Armazenamento ocupado.'));});}
async function request(mode,fn){const db=await openDB();try{return await new Promise((resolve,reject)=>{let value;const tx=db.transaction(STORE,mode),r=fn(tx.objectStore(STORE));r.onsuccess=()=>{value=r.result};r.onerror=()=>reject(r.error);tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Operação cancelada.'));});}finally{db.close();}}
export async function saveMewtwo(file){let bytes=await file.arrayBuffer(),info=await inspectMewtwo(bytes);if(autoOptimizeEnabled()&&bytes.byteLength!==COMPACT.size){try{const out=compactGLB(bytes,COMPACT.keep),report=await inspectMewtwo(out);bytes=out;info=report;}catch(e){console.warn('Original preservado:',e);}}await request('readwrite',s=>s.put(bytes,KEY));return info;}
async function loadLocal592Mewtwo(){try{const bytes=await request('readonly',s=>s.get(KEY));if(!bytes)return null;await inspectMewtwo(bytes);return bytes;}catch(e){console.warn('Mewtwo local indisponível',e);return null;}}
export async function optimizeMewtwo(){const bytes=await request('readonly',s=>s.get(KEY));if(!bytes)return null;await inspectMewtwo(bytes);if(bytes.byteLength===COMPACT.size)return {before:bytes.byteLength,after:bytes.byteLength};const out=compactGLB(bytes,COMPACT.keep);await inspectMewtwo(out);await request('readwrite',s=>s.put(out,KEY));return {before:bytes.byteLength,after:out.byteLength};}
export async function clearMewtwo(){await request('readwrite',s=>s.delete(KEY));}

const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
const phase=(m,age,duration)=>clamp(Number.isFinite(m.ap)?m.ap:age/duration);
const shot=(name,phase)=>({name,phase:clamp(phase)});
const loop=name=>({name,loop:true});
export function mewtwoClip(mode,m={},age=0,air=false){
 const style=Math.abs(Math.trunc(m.style||0)),kind=m.kind||'',name=String(m.attackName||'').toLowerCase(),p=phase(m,age,1);
 const suffix=air?' (Airborne)':'';
 if(mode==='intro')return shot('Roar',age/1.35);
 if(mode==='win')return shot('Pleased',age/1.6);
 if(mode==='faint'||mode==='ko')return age<1.15?shot('Collapse'+suffix,age/1.15):loop('Downed'+suffix);
 if(mode==='hit')return shot((m.hpRatio<.2?'Heavy Hit Reaction':'Light Hit Reaction')+suffix,m.hitProgress??age/.6);
 if(mode==='dodge'){
  const d=clamp(m.dodgeProgress??age/.7);
  return d<.12?shot('Begin Hop Step'+suffix,d/.12):d<.67?shot('Hop Step'+suffix,(d-.12)/.55):shot('Finish Hop Step'+suffix,(d-.67)/.33);
 }
 if(mode==='jump')return age<.10?shot('Take Off',age/.10):loop('Rising Loop');
 if(mode==='charge')return loop('Hover Idle');
 if(mode==='guard')return loop('Battle Ready');
 if(['rush','attack','wind','strike'].includes(mode)){
  const melee=mode==='rush'||['basic','rush','melee'].includes(kind);
  if(melee)return shot(!air&&(style%2||/tail|cauda/.test(name))?'Spinning Tail Sweep':'Lunging Strike'+suffix,p);
  if(kind==='super'||/psystrike|psychic|psíquic|psiquic|beam|raio|confusion|confusão/.test(name)){
   return p<.30?shot('Start Sustained Ranged Attack'+suffix,p/.30):p<.76?shot('Sustained Ranged Attack'+suffix,(p-.30)/.46):shot('End Sustained Ranged Attack'+suffix,(p-.76)/.24);
  }
  return air?shot('Start Sustained Ranged Attack (Airborne)',p):shot('Ranged Palm Thrust',p);
 }
 if(mode==='run'||mode==='move'||m.speed>.35){
  if(air)return loop('Hover Forward');
  return loop(m.speed>2?'Run':'Walk');
 }
 if(air)return loop('Hover Idle');
 return loop(m.alert?'Battle Ready':'Idle');
}
export function attachMewtwo(model,clips,T){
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
 if(!COMPACT.keep.every(n=>bank.has(n)&&Number.isFinite(bank.get(n).duration)&&bank.get(n).duration>0))throw Error('Clips Mewtwo incompletos');
 const bones=new Set();model.traverse(o=>{if(o.isSkinnedMesh)for(const b of o.skeleton.bones)bones.add(b)});
 if(bones.size!==87)throw Error('Esqueleto Mewtwo incompatível');
 return {mixer:new T.AnimationMixer(model),T,bank,actions:new Map(),key:null,previous:null,age:0,clipAge:0,lastTime:0,fade:0,air:false,lift:0};
}
function activate(s,name){
 let a=s.actions.get(name);
 if(!a){a=s.mixer.clipAction(s.bank.get(name));a.setLoop(s.T.LoopOnce,1);a.clampWhenFinished=true;s.actions.set(name,a);}
 a.play();a.enabled=true;a.paused=true;return a;
}
export function poseMewtwo(s,mode,dt,m={}){
 const elapsed=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
 const key=mode+'|'+(['rush','attack','wind','strike'].includes(mode)?(m.attackName||'')+'|'+(m.style||0):'');
 if(s.key!==key||m.reset){s.key=key;s.age=0;}else s.age+=elapsed;
 // Hysteresis prevents flickering between ground and hover when speed fluctuates.
 if(mode==='charge'||mode==='jump')s.air=true;
 else if(mode==='run'||mode==='move')s.air=s.air?m.speed>1.8:m.speed>4;
 else if(['intro','guard','win'].includes(mode))s.air=false;
 else if(mode==='idle'&&s.age>1.5)s.air=!!m.alert;
 const clip=mewtwoClip(mode,m,s.age,s.air),changed=s.current!==clip.name;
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
 // settle() grounds the lowest skinned vertex. Explicit hover offset retains floating motion.
 const target=s.air&&mode!=='faint'&&mode!=='ko'?.24+.035*Math.sin(s.clipAge*4):0;
 s.lift+=(target-s.lift)*(1-Math.exp(-elapsed*12));
 const hop=mode==='dodge'?Math.sin(clamp(m.dodgeProgress)*Math.PI)*.14:0;
 return {lean:0,roll:0,lift:Math.max(0,s.lift+hop),breath:0};
}

export async function loadMewtwo(){return await loadLocal592Mewtwo()||await hostedModel(150,inspectMewtwo);}
