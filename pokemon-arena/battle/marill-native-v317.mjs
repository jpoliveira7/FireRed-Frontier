import {hostedModel} from './hosted-models-v592.mjs';
import {compactGLB,digestGLB,autoOptimizeEnabled} from './glb-optimize-v3119.mjs';
// Exact user-supplied GLB, stored on device only. No copyrighted model bytes in repository.
export const MARILL_FILE='marill.glb';
export const MARILL_SHA='f13c336294fd4b3516172aedea7ac0f182424061b3e8bed8e86a48fd1af0ba25';
export const MARILL_CLIPS=Object.freeze(["Idle","Battle Idle - Swings Tail","Idle - Raises Paw and Blinks","Idle - Looks Over Shoulder","Turn Right 90°","Turn Left 90°","Walk","Run","Battle Entry - Crouch","Battle Entry - Hop","Battle Entry - Land and Settle","Jump - Takeoff","Jump - Rising Pose","Jump - Tuck Feet","Jump - Falling Pose","Jump - Landing","Rest - Sit Down","Rest - Sit Alert","Rest - Stand Up","Sleep - Yawn and Sit","Sleep - Doze Sitting","Sleep - Wake and Stand","Eat - Get Ready","Eat - Chew","Eat - Finish","Call with Raised Paws","Shake It Off","Close Attack - Diving Body Slam","Close Attack - Spinning Tail Swing","Ranged Attack - Short Burst","Ranged Attack - Wind Up","Ranged Attack - Sustained Burst","Ranged Attack - Recover","Take a Hit - Quick Recoil","Take a Hit - Backward Stumble","Stagger - Lose Balance","Stagger - Sway with Drooping Ears","Stagger - Steady Itself","Faint - Fall Back","Faint - Lie on Back","Faint - Spring to Feet","Joyful Spin","Perk Up","Displeased Turn Away","Blink Reference Pose","Mouth Reference Pose","Swimming - Float","Swimming - Float and Smile","Swimming - Turn Right","Swimming - Turn Left","Swimming - Slow Paddle","Swimming - Fast Paddle","Swimming Battle Entry - Dip","Swimming Battle Entry - Surge","Swimming Battle Entry - Settle","Water Jump - Takeoff","Water Jump - Rising Pose","Water Jump - Tuck Feet","Water Jump - Falling Pose","Water Jump - Splashdown","Swimming - Call with Raised Paw","Swimming Close Attack - Leaping Tail Sweep","Swimming Ranged Attack - Wind Up","Swimming Ranged Attack - Sustained Burst","Swimming Ranged Attack - Recover","Swimming - Quick Flinch","Swimming - Backward Tumble","Swimming - Start to Stagger","Swimming - Stagger","Swimming - Recover from Stagger","Swimming - Faint","Swimming - Float Limp","Swimming - Recover from Faint","Swimming - Perk Up"]);
const COMPACT={size:4382444,sha:'b8b08f8ac04a953518508b7c488333f56a2a11b1cca8bf4abacaa047f094b11c',keep:[0,1,2,6,7,8,9,10,11,12,13,14,15,27,28,29,30,31,32,33,34,38,39,41,44,45,72].map(i=>MARILL_CLIPS[i])};
export async function inspectMarill(bytes){
 if(bytes instanceof ArrayBuffer&&bytes.byteLength===COMPACT.size){if(await digestGLB(bytes)!==COMPACT.sha)throw Error('GLB compacto inválido.');return {bytes:bytes.byteLength,clips:COMPACT.keep.length,joints:44};}
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength!==8733316)throw Error('Seleciona marill.glb completo (8,73 MB).');
 const v=new DataView(bytes),n=v.getUint32(12,true);
 if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==bytes.byteLength||v.getUint32(16,true)!==0x4e4f534a||n+28>bytes.byteLength)throw Error('GLB inválido.');
 const d=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,n))),bin=v.getUint32(20+n,true);
 if(v.getUint32(24+n,true)!==0x004e4942||28+n+bin!==bytes.byteLength||d.buffers?.[0]?.byteLength>bin||d.bufferViews?.some(b=>(b.byteOffset||0)+b.byteLength>bin))throw Error('GLB incompleto.');
 if(d.skins?.[0]?.name!=='pm0183_00_00'||new Set(d.skins.flatMap(s=>s.joints)).size!==44||d.animations?.length!==74||!MARILL_CLIPS.every(name=>d.animations.some(a=>a.name===name)))throw Error('Modelo Marill incompatível.');
 if(!globalThis.crypto?.subtle)throw Error('Importação requer HTTPS.');
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(sha!==MARILL_SHA)throw Error('O GLB não corresponde ao ficheiro original.');
 return {bytes:bytes.byteLength,clips:74,joints:44};
}
const DB='arena-local-marill-v316',STORE='models',KEY='marill-183';
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{r.result.createObjectStore(STORE)};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Armazenamento ocupado.'));});}
async function request(mode,fn){const db=await openDB();try{return await new Promise((resolve,reject)=>{let value;const tx=db.transaction(STORE,mode),r=fn(tx.objectStore(STORE));r.onsuccess=()=>{value=r.result};r.onerror=()=>reject(r.error);tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Operação cancelada.'));});}finally{db.close();}}
export async function saveMarill(file){let bytes=await file.arrayBuffer(),info=await inspectMarill(bytes);if(autoOptimizeEnabled()&&bytes.byteLength!==COMPACT.size){try{const out=compactGLB(bytes,COMPACT.keep),report=await inspectMarill(out);bytes=out;info=report;}catch(e){console.warn('Original preservado:',e);}}await request('readwrite',s=>s.put(bytes,KEY));return info;}
async function loadLocal592Marill(){try{const bytes=await request('readonly',s=>s.get(KEY));if(!bytes)return null;await inspectMarill(bytes);return bytes;}catch(e){console.warn('Marill local indisponível',e);return null;}}
export async function optimizeMarill(){const bytes=await request('readonly',s=>s.get(KEY));if(!bytes)return null;await inspectMarill(bytes);if(bytes.byteLength===COMPACT.size)return {before:bytes.byteLength,after:bytes.byteLength};const out=compactGLB(bytes,COMPACT.keep);await inspectMarill(out);await request('readwrite',s=>s.put(out,KEY));return {before:bytes.byteLength,after:out.byteLength};}
export async function clearMarill(){await request('readwrite',s=>s.delete(KEY));}

const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
const phase=(m,age,duration)=>clamp(Number.isFinite(m.ap)?m.ap:age/duration);
const shot=(name,phase)=>({name,phase:clamp(phase)});
const loop=name=>({name,loop:true});
export function marillClip(mode,m={},age=0){
 const kind=m.kind||'',name=String(m.attackName||'').toLowerCase(),p=phase(m,age,1);
 if(mode==='intro')return age<.22?shot('Battle Entry - Crouch',age/.22):age<.6?shot('Battle Entry - Hop',(age-.22)/.38):shot('Battle Entry - Land and Settle',(age-.6)/.6);
 if(mode==='win')return loop('Joyful Spin');
 if(mode==='faint'||mode==='ko')return age<1?shot('Faint - Fall Back',age):loop('Faint - Lie on Back');
 if(mode==='hit')return shot(m.hpRatio<.2?'Take a Hit - Backward Stumble':'Take a Hit - Quick Recoil',m.hitProgress??age/.6);
 if(mode==='dodge'){const d=clamp(m.dodgeProgress??age/.7);return d<.16?shot('Jump - Takeoff',d/.16):d<.72?shot('Jump - Tuck Feet',(d-.16)/.56):shot('Jump - Landing',(d-.72)/.28);}
 if(mode==='jump')return age<.14?shot('Jump - Takeoff',age/.14):age<.5?loop('Jump - Rising Pose'):age<.8?loop('Jump - Falling Pose'):shot('Jump - Landing',(age-.8)/.3);
 if(mode==='charge'||mode==='guard')return loop('Battle Idle - Swings Tail');
 if(['rush','attack','wind','strike'].includes(mode)){
  if(mode==='rush'||['basic','rush','melee'].includes(kind))return shot((m.style%2||/tail|cauda/.test(name))?'Close Attack - Spinning Tail Swing':'Close Attack - Diving Body Slam',p);
  if(kind==='super'||/bomba|hydro|hidro|sustained/.test(name))return p<.3?shot('Ranged Attack - Wind Up',p/.3):p<.76?shot('Ranged Attack - Sustained Burst',(p-.3)/.46):shot('Ranged Attack - Recover',(p-.76)/.24);
  return shot('Ranged Attack - Short Burst',p);
 }
 if(mode==='run'||mode==='move'||m.speed>.35)return loop(m.speed>2?'Run':'Walk');
 return loop(m.alert?'Battle Idle - Swings Tail':'Idle');
}
export function attachMarill(model,clips,T){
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
 if(!COMPACT.keep.every(n=>bank.has(n)&&Number.isFinite(bank.get(n).duration)&&bank.get(n).duration>0))throw Error('Clips Marill incompletos');
 const bones=new Set();model.traverse(o=>{if(o.isSkinnedMesh)for(const b of o.skeleton.bones)bones.add(b)});
 if(bones.size!==44)throw Error('Esqueleto Marill incompatível');
 return {mixer:new T.AnimationMixer(model),T,bank,actions:new Map(),key:null,previous:null,age:0,clipAge:0,lastTime:0,fade:0,air:false,lift:0};
}
function activate(s,name){
 let a=s.actions.get(name);
 if(!a){a=s.mixer.clipAction(s.bank.get(name));a.setLoop(s.T.LoopOnce,1);a.clampWhenFinished=true;s.actions.set(name,a);}
 a.play();a.enabled=true;a.paused=true;return a;
}
export function poseMarill(s,mode,dt,m={}){
 const elapsed=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
 const key=mode+'|'+(['rush','attack','wind','strike'].includes(mode)?(m.attackName||'')+'|'+(m.style||0):'');
 if(s.key!==key||m.reset){s.key=key;s.age=0;}else s.age+=elapsed;
 const clip=marillClip(mode,m,s.age),changed=s.current!==clip.name;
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

export async function loadMarill(){return await loadLocal592Marill()||await hostedModel(183,inspectMarill);}
