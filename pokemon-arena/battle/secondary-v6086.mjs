import {signatureProfile6086} from './signature-v6086.mjs?v=608006';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:0));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const pulse=(u,a,b,c)=>smooth((u-a)/(b-a))*(1-smooth((u-b)/(c-b)));
const attackModes=new Set(['wind','strike','attack','rush']);
const rests=new Set(['idle','guard']);
const moving=new Set(['run','walk','move']);
const dead=new Set(['faint','ko','lose']);
const names={
 head:['head','head1','neck2'],tail:['tail1','tail','tail2','tail3'],
 leftEar:['lear1','leftear','lear','earl'],rightEar:['rear1','rightear','rear','earr'],
 leftWing:['lwing','leftwing','lwing1','wingl'],rightWing:['rwing','rightwing','rwing1','wingr']
};
const byStyle={
 wing:['head','leftWing','rightWing','tail'],swim:['head','tail'],serpent:['head','tail'],
 quadruped:['head','leftEar','rightEar','tail'],horn:['head','tail'],electric:['leftEar','rightEar','tail','head'],
 flare:['head','tail'],ghost:['head','tail'],psychic:['head','tail','leftEar','rightEar'],
 hop:['leftEar','rightEar','tail','head'],gentle:['head','leftEar','rightEar'],sway:['head','tail'],
 blade:['head','tail'],claw:['head','tail','leftEar','rightEar'],martial:['head','tail','leftEar','rightEar'],
 brawler:['head'],heavy:['head','tail'],hammer:['head'],cannon:['head'],orb:[],ooze:['head']
};
export function secondaryFrame6086(state,id,mode,dt,m={},options={}){
 const p=signatureProfile6086(id),zero={head:0,tail:0,ear:0,wing:0,blink:0};
 if(!p)return zero;
 const step=clamp(dt,0,.1),reset=m.reset||state.id!==id||!Number.isFinite(state.time);
 if(reset){state.id=id;state.time=0;state.age=0;state.mode=mode;state.values={...zero};}
 if(options.reduced||options.capture||dead.has(mode)){state.values={...zero};state.mode=mode;state.age=0;return {...zero};}
 if(!step&&!reset)return {...state.values};
 if(state.mode!==mode){state.mode=mode;state.age=0;}
 state.time+=step;state.age+=step;
 const t=state.time*p.tempo,seed=p.seed,u=clamp(m.ap),side=m.actorSide?-1:1;
 const goal={...zero},breath=Math.sin(t*2.7+seed),sway=Math.sin(t*3.1+seed*.5);
 if(rests.has(mode)){
  const weight=mode==='guard'?.45:1;
  goal.head=.026*breath*weight;goal.tail=.065*sway*weight;goal.ear=.036*Math.sin(t*4.3+seed)*weight;goal.wing=.023*breath*weight;
 }else if(moving.has(mode)){
  const speed=clamp((m.speed||0)/4);goal.head=.034*speed;goal.tail=.085*sway*speed;goal.ear=-.046*speed;goal.wing=.034*Math.sin(t*6)*speed;
 }else if(attackModes.has(mode)&&m.kind){
  const melee=mode==='rush'||['basic','rush','melee','lunge'].includes(m.kind),peak=melee?.54:.42;
  const prep=pulse(u,0,peak*.58,peak),release=pulse(u,peak-.10,peak,peak+.24),follow=pulse(u,peak,peak+.15,1);
  goal.head=-.055*prep+.043*release-.019*follow;goal.tail=side*(.09*prep-.10*release+.055*follow);
  goal.ear=-.064*prep-.04*release+.025*follow;goal.wing=-.045*prep+.07*release-.025*follow;
  if(p.style==='psychic'||p.style==='cannon')goal.head*=.50;
  if(p.style==='heavy'||p.style==='horn')goal.head*=1.25;
  if(p.style==='serpent')goal.tail*=1.3;
 }else if(mode==='hit'){
  const k=pulse(clamp(m.hitProgress),0,.19,.9);goal.head=-.075*k;goal.tail=side*.09*k;goal.ear=-.075*k;goal.wing=-.04*k;goal.blink=k;
 }else if(mode==='dodge'){
  const k=Math.sin(Math.PI*clamp(m.dodgeProgress));goal.head=.032*k;goal.tail=-Math.sign(m.side||side)*.10*k;goal.ear=-.052*k;goal.wing=.043*k;
 }else if(mode==='win'||mode==='intro'){
  const k=Math.sin(Math.PI*clamp(state.age/(mode==='win'?1.5:1.1)));goal.head=-.04*k;goal.tail=.08*sway*k;goal.ear=.05*k;goal.wing=.04*k;
 }
 if(rests.has(mode)||moving.has(mode)||mode==='intro'||mode==='win'){
  const period=3.1+((p.seed/6.283)*1.5),b=(state.time+p.seed*.43)%period;
  goal.blink=Math.max(goal.blink,b<.14?Math.sin(Math.PI*b/.14):0);
 }
 const rate=mode==='hit'?25:attackModes.has(mode)?22:rests.has(mode)?9:13,k=reset?1:1-Math.exp(-step*rate);
 for(const key of Object.keys(zero))state.values[key]+=(goal[key]-state.values[key])*k;
 return {...state.values};
}
export function attachSecondary6086(r,T){
 const p=signatureProfile6086(r.id);if(!p)return null;
 const used=new Set(),channels=[];
 for(const role of byStyle[p.style]||[]){
  const bone=names[role].map(n=>r.bones.get(n)).find(b=>b?.isBone&&b.parent&&!used.has(b));
  if(!bone)continue;used.add(bone);
  channels.push({role,bone,base:bone.quaternion.clone(),active:false});
 }
 // Native facial animation owns all morphs if the library includes any morph tracks.
 const nativeMorphs=(r.clips||[]).some(c=>(c.tracks||[]).some(t=>/morphTargetInfluences/i.test(t.name)));
 const face=nativeMorphs||r.faceAtlas?.length?[]:(r.face||[]).filter(f=>f.o?.morphTargetInfluences&&Number.isInteger(f.index)).map(f=>({...f,base:0,active:false}));
 const q=new T.Quaternion(),rootQ=new T.Quaternion(),parentQ=new T.Quaternion(),axis=new T.Vector3(),state={};
 function restore(){
  for(const c of channels)if(c.active){c.bone.quaternion.copy(c.base);c.active=false;}
  for(const f of face)if(f.active){f.o.morphTargetInfluences[f.index]=f.base;f.active=false;}
 }
 function apply(mode,dt,m,options){
  const v=secondaryFrame6086(state,r.id,mode,dt,m,options);
  r.root.getWorldQuaternion(rootQ);
  for(const c of channels){
   const role=c.role,value=role==='head'?v.head:role==='tail'?v.tail:role.endsWith('Ear')?v.ear:v.wing;
   if(Math.abs(value)<1e-6)continue;
   c.base.copy(c.bone.quaternion);c.active=true;
   const sign=role.startsWith('right')?-1:1;
   if(role==='head')axis.set(1,0,0);else if(role==='tail')axis.set(0,1,0);else axis.set(0,0,sign);
   c.bone.parent.getWorldQuaternion(parentQ).invert();axis.applyQuaternion(rootQ).applyQuaternion(parentQ).normalize();
   c.bone.quaternion.premultiply(q.setFromAxisAngle(axis,value)).normalize();c.bone.updateWorldMatrix(false,true);
  }
  for(const f of face){const prior=f.o.morphTargetInfluences[f.index];if(!Number.isFinite(prior)||v.blink<=prior)continue;f.base=prior;f.active=true;f.o.morphTargetInfluences[f.index]=clamp(v.blink);}
 }
 return {restore,apply,stats:{bones:channels.length,face:face.length}};
}
