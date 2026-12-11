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
 return out
}
