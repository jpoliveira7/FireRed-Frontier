export function track36(m,p,dt,hard){
 const wait=hard?.12:.21
 if(!m.eye36)m.eye36={x:p.x,z:p.z,t:0,vx:0,vz:0}
 const b=m.eye36;b.t+=dt
 if(b.t>=wait){
  const dx=p.x-b.x,dz=p.z-b.z,len=Math.hypot(dx,dz),k=len>1.6?0:Math.min(1,3*b.t/(len||1))/b.t;
  b.vx=dx*k;b.vz=dz*k;b.x=p.x;b.z=p.z;b.t=0
 }
 return b
}
export function aim36(p,a,b){
 const k=Math.max(0,Math.min(.23,a.aim||0))
 a.x=p.x+(b?.vx||0)*k;a.z=p.z+(b?.vz||0)*k
}
export function adapt36(base,m,dt,player){
 const eye=track36(m,player,dt,base.label==='Desafio')
 const out={...base,eye36:eye}
 if(Math.hypot(eye.vx,eye.vz)>1.9){
  out.quickBias=Math.min(.21,(base.quickBias||0)+.07)
  out.meleeChance=Math.max(.05,(base.meleeChance||0)*.78)
 }
 // 40.9: adapt to observed motion and repeated attacks, with bounded difficulty and no extra damage.
 const speed=Math.hypot(eye.vx,eye.vz),hard=base.label==='Desafio';
 const pressure=Math.min(1,Math.max(0,(m.chargeTime||0)/2.5));
 if(pressure>.30){out.quickBias=Math.min(hard?.30:.23,(out.quickBias||0)+pressure*.06);out.rest=Math.max(hard?1.35:1.75,base.rest-pressure*.14)}
 if((m.samples||0)>=3&&(m.repeat||0)>=3){out.evadeChance=Math.min(hard?.72:.52,(out.evadeChance||0)+.035);out.guard=Math.min(hard?.38:.26,(out.guard||0)+.025)}
 if(speed>1.9){out.powerBias=Math.max(-.25,(out.powerBias||0)-.06)}
 return out
}
