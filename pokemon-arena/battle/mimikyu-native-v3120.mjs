import {hostedModel} from './hosted-models-v592.mjs';
import {compactGLB,digestGLB} from './glb-optimize-v3119.mjs';
export const MIMIKYU_FILE='mimikyu-disguised-form-optimized.glb',MIMIKYU_SHA='d33b32d350f842bd5a56ce0a840b0a0d189503aa726132fb5dc779633af3e2d3';
const ORIGINAL_SHA='62954b65851ef71dc5f9735f6a19d253ae9d061db752289dbb2dd556fb3983ef';
export const MIMIKYU_CLIPS=Object.freeze(["Idle","Battle Ready","Twitch Costume Ears","Rock and Bow","Turn Right 90°","Turn Left 90°","Walk","Run","Forward Hop: Start","Forward Hop: Airborne","Forward Hop: Settle","Jump: Takeoff","Jump: Rising Loop","Jump: Start Descent","Jump: Falling Loop","Jump: Landing","Cry","Shake Off","Single Shadow Sweep","Double Shadow Sweep","Ranged Attack","Sustained Ranged Attack: Start","Sustained Ranged Attack","Sustained Ranged Attack: End","Recoil (Short)","Recoil (Long)","Stun: Start","Stunned","Recover from Stun","Collapse","Downed","Get Up","Happy Bounce","Perk Up","Duck in Dislike","Disguise Breaks"]);
export async function inspectMimikyu(bytes){
 if(!(bytes instanceof ArrayBuffer)||![13025760,15609016].includes(bytes.byteLength))throw Error('GLB Mimikyu incompatível.');
 const sha=await digestGLB(bytes),original=bytes.byteLength===15609016;
 if(sha!==(original?ORIGINAL_SHA:MIMIKYU_SHA))throw Error('Integridade do Mimikyu não confirmada.');
 return {bytes:bytes.byteLength,clips:original?45:36,joints:151};
}
const DB='arena-local-mimikyu-v3120',STORE='models',KEY='mimikyu-778';
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Armazenamento ocupado.'));});}
async function request(mode,fn){const db=await openDB();try{return await new Promise((resolve,reject)=>{let value;const tx=db.transaction(STORE,mode),r=fn(tx.objectStore(STORE));r.onsuccess=()=>{value=r.result};r.onerror=()=>reject(r.error);tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Operação cancelada.'));});}finally{db.close();}}
export async function saveMimikyu(file){let bytes=await file.arrayBuffer();await inspectMimikyu(bytes);if(bytes.byteLength===15609016){bytes=compactGLB(bytes,MIMIKYU_CLIPS);}const info=await inspectMimikyu(bytes);await request('readwrite',s=>s.put(bytes,KEY));return info;}
async function loadLocal592Mimikyu(){try{const bytes=await request('readonly',s=>s.get(KEY));if(!bytes)return null;await inspectMimikyu(bytes);return bytes;}catch(e){console.warn('Mimikyu local indisponível',e);return null;}}
export async function clearMimikyu(){await request('readwrite',s=>s.delete(KEY));}
const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0)),shot=(name,phase)=>({name,phase:clamp(phase)}),loop=name=>({name,loop:true});
export function mimikyuClip(mode,m={},age=0){
 const kind=m.kind||'',p=clamp(Number.isFinite(m.ap)?m.ap:age);
 if(mode==='intro')return shot('Cry',age/1.1);
 if(mode==='win')return loop('Happy Bounce');
 if(mode==='faint'||mode==='ko')return age<1?shot('Collapse',age):loop('Downed');
 if(mode==='hit')return shot(m.disguiseBreak?'Disguise Breaks':m.hpRatio<.2?'Recoil (Long)':'Recoil (Short)',m.hitProgress??age/.6);
 if(mode==='dodge'){const d=clamp(m.dodgeProgress??age/.7);return d<.2?shot('Forward Hop: Start',d/.2):d<.72?shot('Forward Hop: Airborne',(d-.2)/.52):shot('Forward Hop: Settle',(d-.72)/.28);}
 if(mode==='jump')return age<.14?shot('Jump: Takeoff',age/.14):age<.5?loop('Jump: Rising Loop'):age<.8?loop('Jump: Falling Loop'):shot('Jump: Landing',(age-.8)/.3);
 if(mode==='charge'||mode==='guard')return loop('Battle Ready');
 if(['rush','attack','wind','strike'].includes(mode)){
  if(mode==='rush'||['basic','rush','melee','lunge'].includes(kind))return shot(m.style%2?'Double Shadow Sweep':'Single Shadow Sweep',p);
  if(kind==='super')return p<.3?shot('Sustained Ranged Attack: Start',p/.3):p<.76?shot('Sustained Ranged Attack',(p-.3)/.46):shot('Sustained Ranged Attack: End',(p-.76)/.24);
  return shot('Ranged Attack',p);
 }
 if(mode==='run'||mode==='move'||m.speed>.35)return loop(m.speed>2?'Run':'Walk');
 return loop(m.alert?'Battle Ready':'Idle');
}
export function attachMimikyu(model,clips,T){
 const bank=new Map();
 for(const clip of clips){for(const track of clip.tracks)if(/(?:^|\.)origin\.position$/i.test(track.name)&&track.getValueSize()===3)for(let i=0;i<track.values.length;i+=3){track.values[i]=0;track.values[i+2]=0;}bank.set(clip.name,clip);}
 if(!MIMIKYU_CLIPS.every(n=>bank.has(n)&&Number.isFinite(bank.get(n).duration)&&bank.get(n).duration>0))throw Error('Clips Mimikyu incompletos');
 const bones=new Set();model.traverse(o=>{if(o.isSkinnedMesh)for(const b of o.skeleton.bones)bones.add(b)});
 if(bones.size!==151)throw Error('Esqueleto Mimikyu incompatível');
 return {mixer:new T.AnimationMixer(model),T,bank,actions:new Map(),key:null,previous:null,age:0,clipAge:0,lastTime:0,fade:0,air:false,lift:0,disguiseBroken:false,breakHit:false};
}
function activate(s,name){let a=s.actions.get(name);if(!a){a=s.mixer.clipAction(s.bank.get(name));a.setLoop(s.T.LoopOnce,1);a.clampWhenFinished=true;s.actions.set(name,a);}a.play();a.enabled=true;a.paused=true;return a;}
export function poseMimikyu(s,mode,dt,m={}){
 const elapsed=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0)),key=mode+'|'+(['rush','attack','wind','strike'].includes(mode)?(m.attackName||'')+'|'+(m.style||0):'');
 if(s.key!==key||m.reset){if(mode==='intro'&&s.key!==key)s.disguiseBroken=false;if(mode==='hit'&&s.key!==key){s.breakHit=!s.disguiseBroken;s.disguiseBroken=true;}else if(mode!=='hit')s.breakHit=false;s.key=key;s.age=0;}else s.age+=elapsed;
 const clip=mimikyuClip(mode,{...m,disguiseBreak:s.breakHit},s.age),changed=s.current!==clip.name;
 if(changed||m.reset){if(s.previous&&s.previous!==s.current&&s.previous!==clip.name)s.actions.get(s.previous)?.stop();s.previous=s.current;s.previousTime=s.lastTime;s.fade=0;s.clipAge=0;s.current=clip.name;}else{s.fade+=elapsed;s.clipAge+=elapsed;}
 const length=s.bank.get(clip.name).duration;s.lastTime=clip.loop?s.clipAge%length:Math.min(length-1e-5,clip.phase*length);
 const mix=s.previous&&s.previous!==s.current?clamp(s.fade/.14):1,a=activate(s,s.current);a.setEffectiveWeight(mix);a.time=s.lastTime;
 if(s.previous&&s.previous!==s.current){const old=s.actions.get(s.previous);if(mix<1){old.setEffectiveWeight(1-mix);old.time=s.previousTime;}else{old.stop();s.previous=null;}}
 s.mixer.update(0);return {lean:0,roll:0,lift:mode==='dodge'?Math.sin(clamp(m.dodgeProgress??s.age/.7)*Math.PI)*.14:mode==='jump'?Math.sin(clamp(s.age/1.1)*Math.PI)*.35:0,breath:0};
}

export async function loadMimikyu(){return await loadLocal592Mimikyu()||await hostedModel(778,inspectMimikyu);}
