// Animation Engine 2.0: presentation-only, one root owner per fighter.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:0));
const unit=v=>clamp(v,0,1),mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,dt,hz,limit=Infinity)=>a+clamp((b-a)*(1-Math.exp(-dt*hz)),-limit*dt,limit*dt);
export function createPresentation607(){return {key:null,prev:null,now:null}}
export function sample607(s,key,p,e,phase=null,progress=0,advance=false){
 const next={p:[p.x,p.z],e:[e.x,e.z],phase,progress};
 if(s.key!==key||!s.now){s.key=key;s.prev=s.now=next;return}
 if(advance){s.prev=s.now;s.now=next;}
}
export function read607(s,alpha){
 const a=s.prev,b=s.now,t=unit(alpha);
 const pair=(x,y)=>Math.hypot(y[0]-x[0],y[1]-x[1])>1.2?y.slice():[mix(x[0],y[0],t),mix(x[1],y[1],t)];
 return {p:pair(a.p,b.p),e:pair(a.e,b.e),progress:a.phase===b.phase&&b.phase&&b.progress>=a.progress?mix(a.progress,b.progress,t):b.progress};
}
export function hitActive607(f){return !!f?.actual&&f.t>=0&&f.t<.34}
export function recoil607(s,target,dt,reset=false){
 const t=clamp(dt,0,.1),goal=clamp(target,0,.48);
 if(reset||!Number.isFinite(s.value))s.value=0;
 if(t>0)s.value=smooth(s.value,goal,t,goal>s.value?30:16,6);
 if(s.value<.0005&&goal===0)s.value=0;
 return s.value;
}
export function facing607(previous,wanted,dt,reset=false){
 if(reset||!Number.isFinite(previous))return wanted;
 const d=Math.atan2(Math.sin(wanted-previous),Math.cos(wanted-previous));
 return previous+smooth(0,d,clamp(dt,0,.1),12,5.5);
}
export function root607(s,pose,mode,dt,{reset=false,height=1.4,reduced=false,scene=false}={}){
 const t=clamp(dt,0,.1),h=Math.max(.08,height),rest=mode==='idle'||mode==='guard';
 const limit=scene?Math.PI:rest?.065:mode==='hit'?.32:.40;
 const liftLimit=scene?h*1.7:rest?h*.012:Math.min(.45,h*.25);
 const goal={lean:clamp(pose.lean,-limit,limit),roll:clamp(pose.roll,-limit,limit),lift:clamp(pose.lift,0,liftLimit)};
 if(reduced&&!scene){goal.lean*=.5;goal.roll*=.5;goal.lift*=.5}
 if(reset||!Number.isFinite(s.lean)){Object.assign(s,goal);return {...goal}}
 const hz=rest?11:mode==='hit'?25:18;
 s.lean=smooth(s.lean,goal.lean,t,hz,scene?12:4.5);
 s.roll=smooth(s.roll,goal.roll,t,hz,scene?12:4.5);
 s.lift=smooth(s.lift,goal.lift,t,hz,Math.max(.15,h*(scene?7:2.5)));
 return {lean:s.lean,roll:s.roll,lift:s.lift};
}
export function ground607(s,target,dt,mode,reset=false,height=1.4){
 if(!Number.isFinite(target))return Number.isFinite(s.y)?s.y:0;
 if(reset||!Number.isFinite(s.y)){s.y=s.prev=s.older=target;return target}
 const t=clamp(dt,0,.1);if(!t)return s.y;
 const a=s.prev,b=s.older; s.older=a;s.prev=target;
 const median=a+b+target-Math.min(a,b,target)-Math.max(a,b,target);
 const rest=mode==='idle'||mode==='guard',h=Math.max(.08,height);
 const band=Math.max(.002,Math.min(.012,h*(rest?.008:.004)));
 const error=median-s.y;if(Math.abs(error)<=band)return s.y;
 s.y=smooth(s.y,median-Math.sign(error)*band,t,rest?7:20,Math.max(.12,h*(rest?.25:3)));
 return s.y;
}
export function locomotion607(s,mode,speed,dt,reset=false){
 if(reset||!['idle','run','move','walk'].includes(mode)){s.mode=mode;s.idleAge=0;return mode}
 if(!['idle','run','move','walk'].includes(s.mode))s.mode=mode;
 const moving=mode!=='idle';
 if(moving&&speed>.13){s.mode=mode;s.idleAge=0}
 else if(s.mode!=='idle'){s.idleAge=(s.idleAge||0)+clamp(dt,0,.1);if(s.idleAge>=.075)s.mode='idle'}
 return s.mode||'idle';
}

// Stable support plane: animation tracks own vertical movement; the rig only prevents excessive floor penetration.
export function support608(s,target,dt,mode,reset=false,height=1.4){
 const anchor=.018,h=Math.max(.08,Number.isFinite(height)?height:1.4);
 const t=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
 const rest=mode==='idle'||mode==='guard';
 const sample=Number.isFinite(target)?Math.max(anchor,Math.min(anchor+h*.12,target)):anchor;
 if(reset||!Number.isFinite(s.y)){s.y=anchor;s.a=s.b=anchor;}
 if(!t)return s.y;
 let goal=anchor;
 if(!rest){
  const a=s.a,b=s.b;s.b=a;s.a=sample;
  goal=a+b+sample-Math.min(a,b,sample)-Math.max(a,b,sample);
 }else{s.a=s.b=anchor;}
 const delta=goal-s.y,limit=h*.38*t;
 s.y+=Math.max(-limit,Math.min(limit,delta*(1-Math.exp(-t*9))));
 if(Math.abs(s.y-goal)<.00015)s.y=goal;
 return s.y;
}
