import {loadHostedModel,hasHostedModel} from './hosted-models-v3117.mjs';
import {loadHostedModel} from './hosted-models-v3117.mjs';
// Local-only Pokemon Stadium Pikachu import. No model bytes are uploaded or embedded.
export const PIKACHU_FILE='import-pokemon-stadium-025-pikachu.glb';
export const PIKACHU_SHA='899f01c44f2baefd57ca0c59155caca01a8bbea839666aaffbd6d2a3bed2aca3';
export const CLIP_NAMES=Object.freeze(['idle','anim1','attack_default','attack','attack_2','attack_3','attack_4','attack_5','attack_6','attack_7','attack_8','faint','entrance']);
const DB='arena-local-stadium-v311',STORE='models',KEY='pikachu-025';
export async function inspectPikachu(bytes){
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength!==2203632)throw Error('Seleciona o GLB original do Pikachu (2,20 MB).');
 const view=new DataView(bytes);
 if(view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2||view.getUint32(8,true)!==bytes.byteLength)throw Error('GLB inválido.');
 const size=view.getUint32(12,true);
 if(view.getUint32(16,true)!==0x4e4f534a||size+20>bytes.byteLength)throw Error('JSON GLB inválido.');
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size)));
 if(doc.extras?.species!==25||doc.skins?.[0]?.joints?.length!==37||doc.animations?.length!==13||!CLIP_NAMES.every(name=>doc.animations.some(a=>a.name===name)))throw Error('O modelo não corresponde ao Pikachu Stadium.');
 if(!globalThis.crypto?.subtle)throw Error('Importação requer uma ligação HTTPS.');
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(hash!==PIKACHU_SHA)throw Error('O ficheiro não corresponde ao original enviado.');
 return {bytes:bytes.byteLength,clips:CLIP_NAMES.length,joints:37};
}
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE);};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Armazenamento ocupado; fecha outras páginas do jogo.'));});}
async function request(mode,fn){const db=await openDB();try{return await new Promise((resolve,reject)=>{let value;const tx=db.transaction(STORE,mode),r=fn(tx.objectStore(STORE));r.onsuccess=()=>{value=r.result;};r.onerror=()=>reject(r.error);tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Operação cancelada.'));});}finally{db.close();}}
export async function savePikachu(file){const bytes=await file.arrayBuffer();const report=await inspectPikachu(bytes);await request('readwrite',s=>s.put(bytes,KEY));return report;}
export async function loadPikachu(){const hosted=await loadHostedModel(25,inspectPikachu);if(hosted)return hosted;return loadLocalPikachu();}
export async function availablePikachu(){return await hasHostedModel(25)||!!(await loadLocalPikachu());}
async function loadLocalPikachu(){const hosted=await loadHostedModel(25,inspectPikachu);if(hosted)return hosted;try{const bytes=await request('readonly',s=>s.get(KEY));if(!bytes)return null;await inspectPikachu(bytes);return bytes;}catch(e){console.warn('Modelo Stadium local indisponível',e);return null;}}
export async function clearPikachu(){await request('readwrite',s=>s.delete(KEY));}
const clamp=v=>Math.max(0,Math.min(1,Number.isFinite(v)?v:0));
// Nine attacks have generic export names, so this is a deterministic preliminary slot map,
// not a claim that the original attack names are known.
const attacks=['attack_default','attack','attack_2','attack_3','attack_4','attack_5','attack_6','attack_7','attack_8'];
export function stadiumClip(mode,m={},age=0){
 const style=((Math.trunc(m.style||0)%4)+4)%4,progress=clamp(m.ap);
 if(mode==='intro')return {name:'entrance',phase:clamp(age/1.1),loop:false};
 if(mode==='faint'||mode==='ko')return {name:'faint',phase:clamp(age/1.2),loop:false};
 if(['attack','rush','wind','strike'].includes(mode)){
  const name=m.kind==='super'?attacks[8]:m.kind==='bolt'?attacks[4+style%2]:m.kind==='shot'?attacks[6+style%2]:attacks[style];
  return {name,phase:progress,loop:false};
 }
 // No verified locomotion, hit, guard or victory clip; do not mislabel anim1.
 return {name:'idle',phase:age,loop:true};
}
export function attachStadiumPikachu(model,clips,T){
 const bank=new Map(clips.map(c=>[c.name,c]));
 if(!CLIP_NAMES.every(name=>bank.has(name)))throw Error('Clips Stadium incompletos');
 const mixer=new T.AnimationMixer(model),actions=new Map(),rest=[];
 model.traverse(o=>{if(o.isBone)rest.push(o);});
 if(rest.length!==37)throw Error('Esqueleto Stadium incompatível');
 for(const name of CLIP_NAMES){const clip=bank.get(name);if(!Number.isFinite(clip.duration)||clip.duration<=0)throw Error('Clip inválido '+name);const a=mixer.clipAction(clip);a.play();a.enabled=true;a.paused=true;a.setEffectiveWeight(0);actions.set(name,a);}
 return {mixer,bank,actions,key:null,previous:null,age:0,lastTime:0};
}
export function poseStadium(s,mode,dt,m={}){
 const elapsed=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0)),next=stadiumClip(mode,m,s.age);
 const key=mode+'|'+next.name+'|'+(['attack','rush','wind','strike'].includes(mode)?m.style||0:0);
 if(s.key!==key||m.reset){s.previous=s.key?s.current:null;s.key=key;s.age=0;s.fade=0;s.previousTime=s.lastTime;}else{s.age+=elapsed;s.fade+=elapsed;}
 const clip=stadiumClip(mode,m,s.age),a=s.actions.get(clip.name),length=s.bank.get(clip.name).duration;
 s.current=clip.name;s.lastTime=clip.loop?((s.age%length)+length)%length:Math.min(length,clip.phase*length);
 const mix=s.previous&&s.previous!==s.current?clamp(s.fade/.12):1;
 for(const [name,act] of s.actions){act.enabled=true;act.setEffectiveWeight(name===s.current?mix:name===s.previous?1-mix:0);}
 a.time=s.lastTime;if(s.previous&&s.previous!==s.current)s.actions.get(s.previous).time=s.previousTime;
 s.mixer.update(0);
 // Motion and position on the battlefield remain controlled by the engine.
 return {lean:mode==='run'?.12:mode==='dodge'?.15:mode==='hit'?-.14:0,roll:mode==='dodge'?.18*(m.side||1):0,lift:0,breath:0};
}
