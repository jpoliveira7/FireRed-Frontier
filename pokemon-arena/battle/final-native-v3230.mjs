// Three verified local GLBs. No models or save data are uploaded.
export const specs=Object.freeze([{"id":887,"name":"Dragapult","size":14044120,"sha":"4053bc16d1cc766b9c0afe05d19617bc925716adf4bf30e44b0ce12d76f288dc","shiny":false,"kind":"dragapult-local","height":1.75,"clips":["Idle Hover","Battle Hover","Glide","Glide Fast","Quick Step - Lift Tail and Push Off","Quick Step - Glide Sideways","Quick Step - Curl Tail and Settle","Rise - Extend Tail and Push Off","Rise with Tail Trailing","Descend - Curl Tail Up","Descend with Tail Raised","Level Off and Lower Tail","Call - Lift Head and Open Mouth","Attack - Rear Up and Strike","Attack - Dive Forward and Recover","Ranged Attack - Snap Tail Up","Sustained Attack - Straighten and Aim","Sustained Attack - Hold Aim","Sustained Attack - Curl Tail and Float Upright","Hit - Jolt Upward","Heavy Hit - Spin Back and Recover","Faint - Sink and Curl Up","Fainted Curled Up","Celebrate - Lift Head and Twist Tail"]},{"id":937,"name":"Ceruledge","size":8907084,"sha":"baa1685d459b6c7cafc169d11358e65184d733e00a4afd9bab9ea223aea10c8d","shiny":true,"kind":"ceruledge-local","height":1.65,"clips":["Idle","Battle Ready","Walk","Run","Hop - Takeoff","Hop - Midair","Hop - Landing","Jump - Takeoff","Jump - Rising","Jump - Start Falling","Jump - Falling","Jump - Land","Battle Cry - Cross and Spread Blades","Close Attack - Leaping Sweep","Close Attack - Low Lunging Slash","Ranged Attack - Cross and Sweep","Ranged Attack - Bring Both Blades Forward","Ranged Attack - Hold Both Blades Forward","Ranged Attack - Raise and Lower Blades","Hit Reaction - Short","Hit Reaction - Long","Faint","Fainted","Pleased - Folds Arms"]},{"id":936,"name":"Armarouge","size":8918648,"sha":"ecce4cdaa3364f9476e9712f5c0e4246a28b37479b8495c872a74d6ab9d616a1","shiny":false,"kind":"armarouge-local","height":1.65,"clips":["Idle","Battle Idle","Walk","Run","Hop - Takeoff","Hop - Midair","Hop - Landing","Jump - Takeoff","Jump - Rising","Jump - Start Falling","Jump - Falling","Jump - Land","Cry","Close Attack - Lunging Strike","Close Attack - Forward Slam","Ranged Attack - Forward Arm Thrust","Cannon - Assemble","Cannon - Aim","Cannon - Restore Shoulder Armor","Hit Reaction - Short","Hit Reaction - Long","Faint","Fainted","Pleased"]}]);
const spec=id=>specs.find(s=>s.id===Number(id)),DB='arena-local-final-roster-v3230',STORE='models';
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
export async function inspectFinalModel(id,bytes){
 const s=spec(id);if(!s||!(bytes instanceof ArrayBuffer)||bytes.byteLength!==s.size)throw Error('GLB incompatível.');
 const h=new DataView(bytes);if(h.getUint32(0,true)!==0x46546c67||h.getUint32(4,true)!==2||h.getUint32(8,true)!==bytes.byteLength)throw Error('Cabeçalho GLB inválido.');
 if(hex(await crypto.subtle.digest('SHA-256',bytes))!==s.sha)throw Error('Integridade do modelo não confirmada.');
 return {bytes:bytes.byteLength};
}
function open(){return new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('Armazenamento ocupado.'));});}
async function request(mode,fn){const db=await open();try{return await new Promise((ok,no)=>{let value;const t=db.transaction(STORE,mode),r=fn(t.objectStore(STORE));r.onsuccess=()=>{value=r.result};r.onerror=()=>no(r.error);t.oncomplete=()=>ok(value);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error||Error('Operação cancelada.'));});}finally{db.close();}}
export async function saveFinalModel(id,file){const bytes=await file.arrayBuffer();await inspectFinalModel(id,bytes);await request('readwrite',s=>s.put(bytes,Number(id)));return {bytes:bytes.byteLength};}
export async function loadFinalModel(id){try{const bytes=await request('readonly',s=>s.get(Number(id)));if(!bytes)return null;await inspectFinalModel(id,bytes);return bytes;}catch(e){console.warn('Modelo indisponível',id,e);return null;}}
export async function clearFinalModel(id){await request('readwrite',s=>s.delete(Number(id)));}
export const DRAGAPULT_SHA='4053bc16d1cc766b9c0afe05d19617bc925716adf4bf30e44b0ce12d76f288dc'; export const inspectDragapult=b=>inspectFinalModel(887,b), saveDragapult=f=>saveFinalModel(887,f), loadDragapult=()=>loadFinalModel(887);
export const CERULEDGE_SHA='baa1685d459b6c7cafc169d11358e65184d733e00a4afd9bab9ea223aea10c8d'; export const inspectCeruledge=b=>inspectFinalModel(937,b), saveCeruledge=f=>saveFinalModel(937,f), loadCeruledge=()=>loadFinalModel(937);
export const ARMAROUGE_SHA='ecce4cdaa3364f9476e9712f5c0e4246a28b37479b8495c872a74d6ab9d616a1'; export const inspectArmarouge=b=>inspectFinalModel(936,b), saveArmarouge=f=>saveFinalModel(936,f), loadArmarouge=()=>loadFinalModel(936);
const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
export function finalClip(id,mode,m={},age=0){
 const s=spec(id);if(!s)throw Error('Modelo desconhecido.');const c=s.clips,p=clamp(Number.isFinite(m.ap)?m.ap:age),shot=(i,t)=>({name:c[i],phase:clamp(t)}),loop=i=>({name:c[i],loop:true});
 if(mode==='intro')return shot(12,age/1.1);if(mode==='win')return loop(23);if(mode==='faint'||mode==='ko')return age<1?shot(21,age):loop(22);
 if(mode==='hit')return shot(m.hpRatio<.2?20:19,m.hitProgress??age/.6);
 if(mode==='dodge'){const d=clamp(m.dodgeProgress??age/.7);return d<.2?shot(4,d/.2):d<.72?shot(5,(d-.2)/.52):shot(6,(d-.72)/.28);}
 if(mode==='jump')return age<.14?shot(7,age/.14):age<.5?loop(8):age<.65?shot(9,(age-.5)/.15):age<.8?loop(10):shot(11,(age-.8)/.3);
 if(mode==='charge'||mode==='guard')return loop(1);
 if(['rush','attack','wind','strike'].includes(mode)){if(mode==='rush'||['basic','rush','melee','lunge'].includes(m.kind))return shot(m.style%2?14:13,p);if(m.kind==='super')return p<.3?shot(16,p/.3):p<.76?shot(17,(p-.3)/.46):shot(18,(p-.76)/.24);return shot(15,p);}
 if(mode==='run'||mode==='move'||m.speed>.35)return loop(m.speed>2?3:2);return loop(m.alert?1:0);
}
export function attachFinalModel(id,model,clips,T){
 const s=spec(id),bank=new Map(clips.map(c=>[c.name,c]));
 if(!s.clips.every(n=>bank.has(n)&&Number.isFinite(bank.get(n).duration)&&bank.get(n).duration>0))throw Error('Clips incompletos: '+s.name);
 for(const clip of clips)for(const track of clip.tracks)if(/(?:^|\\.)origin\\.position$/i.test(track.name)&&track.getValueSize()===3)for(let i=0;i<track.values.length;i+=3){track.values[i]=0;track.values[i+2]=0;}
 return {id,T,mixer:new T.AnimationMixer(model),bank,actions:new Map(),key:null,age:0,clipAge:0,fade:0,lastTime:0,previous:null};
}
function action(s,name){let a=s.actions.get(name);if(!a){a=s.mixer.clipAction(s.bank.get(name));a.setLoop(s.T.LoopOnce,1);a.clampWhenFinished=true;s.actions.set(name,a);}a.play();a.enabled=true;a.paused=true;return a;}
export function poseFinalModel(s,mode,dt,m={}){
 const elapsed=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0)),key=mode+'|'+(m.attackName||'')+'|'+(m.style||0);
 if(s.key!==key||m.reset){s.key=key;s.age=0;}else s.age+=elapsed;
 const clip=finalClip(s.id,mode,m,s.age);
 if(s.current!==clip.name||m.reset){if(s.previous&&s.previous!==s.current&&s.previous!==clip.name)s.actions.get(s.previous)?.stop();s.previous=s.current;s.previousTime=s.lastTime;s.current=clip.name;s.clipAge=0;s.fade=0;}else{s.clipAge+=elapsed;s.fade+=elapsed;}
 const length=s.bank.get(clip.name).duration;s.lastTime=clip.loop?s.clipAge%length:Math.min(length-1e-5,clip.phase*length);
 const mix=s.previous&&s.previous!==s.current?clamp(s.fade/.14):1,a=action(s,s.current);a.setEffectiveWeight(mix);a.time=s.lastTime;
 if(s.previous&&s.previous!==s.current){const old=s.actions.get(s.previous);if(mix<1){old.setEffectiveWeight(1-mix);old.time=s.previousTime;}else{old.stop();s.previous=null;}}
 s.mixer.update(0);return {lean:0,roll:0,lift:mode==='jump'?Math.sin(clamp(s.age/1.1)*Math.PI)*.35:0,breath:0};
}
