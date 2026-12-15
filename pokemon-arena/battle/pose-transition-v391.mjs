// Pose interpolation uses reusable snapshots of the last visible skeleton.
// Every clip still receives the engine's exact normalised action time.
export function blendDuration391(mode){
 if(mode==='hit'||mode==='dodge')return .055;
 if(mode==='rush'||mode==='attack'||mode==='wind'||mode==='strike')return .09;
 if(mode==='faint'||mode==='ko')return .11;
 if(mode==='run'||mode==='move')return .16;
 return .18;
}
export function createPoseBlend391(bones){
 const slots=Array.from(bones,b=>({b,lastQ:b.quaternion.clone(),lastP:b.position.clone(),lastS:b.scale.clone(),fromQ:b.quaternion.clone(),fromP:b.position.clone(),fromS:b.scale.clone()}));
 return {slots,key:null,age:0,duration:0,phase:0,body:null,fromBody:null}
}
export function blendPose391(s,key,mode,dt,m,body){
 const step=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
 const reaction=mode==='hit',phase=reaction?(Number.isFinite(m.hitProgress)?m.hitProgress:0):(Number.isFinite(m.ap)?m.ap:0),attacking=['rush','attack','wind','strike'].includes(mode);
 const reset=m.reset||s.key===null,wrap=attacking&&s.phase>.68&&phase<.18||reaction&&s.key===key&&s.phase>.20&&phase<s.phase-.18;
 if(reset){s.age=s.duration=0;s.fromBody=null}
 else if(s.key!==key||wrap){
  for(const x of s.slots){x.fromQ.copy(x.lastQ);x.fromP.copy(x.lastP);x.fromS.copy(x.lastS)}
  s.fromBody=s.body&&{...s.body};s.age=0;s.duration=blendDuration391(mode);
 }
 s.key=key;s.phase=phase;
 s.age=Math.min(s.duration,s.age+step);
 const u=s.duration?s.age/s.duration:1,k=u*u*(3-2*u);
 for(const x of s.slots){
  if(k<1){x.b.quaternion.slerp(x.fromQ,1-k).normalize();x.b.position.lerp(x.fromP,1-k);x.b.scale.lerp(x.fromS,1-k)}
  x.lastQ.copy(x.b.quaternion);x.lastP.copy(x.b.position);x.lastS.copy(x.b.scale)
 }
 const out={...body};
 if(k<1&&s.fromBody)for(const p of ['lean','roll','lift','breath'])out[p]=(s.fromBody[p]||0)*(1-k)+(body[p]||0)*k;
 s.body=out;return out;
}
export function strideRate391(speed,mode){
 if(!Number.isFinite(speed))return 1;
 return Math.min(1.6,Math.max(.65,Math.abs(speed)/(mode==='run'?2.5:1.45)));
}
