// Native skeletal animation adapter. Only explicitly matched clips with verified bone coverage are used.
// Root motion remains owned by the battle engine.
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
const aliases={
 idle:['battleidle','combatidle','fightidle','idle','wait','standby'],
 run:['run','running','battlewalk','walk'],back:['backstep','walkbackward','backwardrun','retreat'],
 left:['strafeleft','sidestepleft'],right:['straferight','sidestepright'],
 dodge:['dodge','evade','avoid','sidestep'],guard:['guard','block','defend','protect'],
 hit:['hit','damage','hurt','recoil'],intro:['entry','entrance','appear','intro'],
 win:['victory','win','celebrate'],faint:['faint','death','defeat','down'],charge:['charge','powerup'],
 cross:['sococruzado','crosschop','crosspunch'],vacuum:['ondadevacuo','vacuumwave'],
 ultimate:['socosupremo'],chop:['golpedekarate','karatechop'],uppercut:['punhodreno','drainpunch'],
 hook:['socodinamico','dynamicpunch'],flurry:['combatecorpoacorpo','closecombat'],
 shoulder:['investida','tackle'],jab:['jab','basicpunch','punch'],rush:['rush','combo'],
 'quick-wave':['descargarapida','quickwave'],'pulse-start':['pulsoinicial'],'pulse':['pulsodelutador']
};
export function nativeAction(mode,action,m={}){
 if(mode==='run'||action==='run'){if(m.forward<-.55)return 'back';if(Math.abs(m.side||0)>.65)return m.side<0?'left':'right';return 'run';}
 return action||mode;
}
export function findNativeClip(clips,key,map){
 if(map&&Object.hasOwn(map,key))return clips.find(c=>c.name===map[key])||null;
 const names=aliases[key]||[key];
 for(const a of names){const c=clips.find(c=>normalize(c.name)===normalize(a));if(c)return c;}
 return null;
}
export function collectNativeCombat(r,model,clips,T,clipMap=null){
 const bank=new Map(),bones=new Map();model.traverse(b=>{if(b.isBone){bones.set(b.name,b);bones.set(b.uuid,b);}});
 for(const c of clips||[]){if(!Number.isFinite(c.duration)||c.duration<=.05)continue;const channels=[];
  for(const tr of c.tracks||[]){let parsed;try{parsed=T.PropertyBinding.parseTrackName(tr.name);}catch{continue;}
   if(parsed.propertyName!=='quaternion'||tr.getValueSize()!==4)continue;
   const b=bones.get(parsed.nodeName)||r.bones.get(normalize(parsed.nodeName));if(!b||!r.rest.has(b))continue;
   channels.push({bone:b,interpolant:tr.createInterpolant()});
  }
  const set=new Set(channels.map(x=>x.bone)),chains=r.articulation?.arms||[],legs=r.legs||[];
  const valid=chains.length===4&&legs.length===2&&chains.every(c=>set.has(c.arm)&&set.has(c.elbow))&&legs.every(l=>set.has(l.hip)&&set.has(l.knee));
  bank.set(c,{channels,valid,coverage:channels.length});
 }
 return {clips:clips||[],bank,clipMap};
}
export function nativeCombatPose(r,mode,action,m,T){
 const lib=r.nativeCombat;if(!lib)return false;const key=nativeAction(mode,action,m),clip=findNativeClip(lib.clips,key,lib.clipMap),entry=lib.bank.get(clip);
 if(!entry?.valid)return false;
 const loop=['idle','run','back','left','right','guard','charge'].includes(key);
 const phase=Number.isFinite(m.ap)?Math.max(0,Math.min(1,m.ap)):0;
 const t=loop?r.clock.age%clip.duration:['attack','rush','wind','strike'].includes(mode)?phase*clip.duration:Math.min(clip.duration,r.clock.age);
 // Sample all tracks first; never partially apply a corrupt clip.
 const sampled=[];
 for(const x of entry.channels){const a=x.interpolant.evaluate(t);if(a.length!==4||!Array.from(a).every(Number.isFinite))return false;const q=new T.Quaternion().fromArray(a);if(q.lengthSq()<1e-8)return false;sampled.push([x.bone,q.normalize()]);}
 for(const [bone,q] of sampled)bone.quaternion.copy(q);
 return true;
}
export function nativeCombatAudit(r){const lib=r.nativeCombat;if(!lib)return [];return lib.clips.map(c=>({name:c.name,duration:c.duration,channels:lib.bank.get(c)?.coverage||0,compatible:!!lib.bank.get(c)?.valid,actions:Object.keys(aliases).filter(k=>findNativeClip(lib.clips,k,lib.clipMap)===c)}));}

export function hasNativeActions(r,actions){const lib=r.nativeCombat;return !!lib&&actions.every(key=>lib.bank.get(findNativeClip(lib.clips,key,lib.clipMap))?.valid===true);}
