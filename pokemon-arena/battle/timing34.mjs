export function precise34(a,p,e,spacing=null){
 if(spacing){
  if(!a||a.hit||a.phase!=='strike')return false;
  if(a.kind==='melee'){
   const reach=spacing.contact+.35, speed=spacing.enemySlow?6.6*.65:6.6;
   const travel=Math.max(0,Math.hypot(e.x-p.x,e.z-p.z)-reach)/speed;
   const impact=Math.max(0,a.launch-a.t,travel);
   return Number.isFinite(impact)&&impact<=.17&&a.t+impact<=.92;
  }
  const q=a.projectile;if(!q||q.life<=0)return false;
  const radius=spacing.playerRadius+.13,x=p.x-q.x,z=p.z-q.z,v2=q.vx*q.vx+q.vz*q.vz;
  if(!Number.isFinite(radius)||radius<=0||!Number.isFinite(x+z+v2))return false;
  if(x*x+z*z<=radius*radius)return true;
  if(v2<=0)return false;
  const t=(x*q.vx+z*q.vz)/v2,miss2=(x-t*q.vx)**2+(z-t*q.vz)**2;
  if(t<0||miss2>radius*radius)return false;
  return t-Math.sqrt(Math.max(0,(radius*radius-miss2)/v2))<=Math.min(q.life,.17);
 }
 if(!a||a.hit||a.phase!=='strike')return false;
 if(a.kind==='melee'){
  const left=a.launch-a.t;
  return left>=0&&left<=.17&&Math.hypot(e.x-p.x,e.z-p.z)<=1.38+5.6*left
 }
 const q=a.projectile;if(!q)return false;
 const x=p.x-q.x,z=p.z-q.z,v2=q.vx*q.vx+q.vz*q.vz;
 if(!v2)return false;
 const t=(x*q.vx+z*q.vz)/v2,miss2=(x-t*q.vx)**2+(z-t*q.vz)**2;
 if(t<0||miss2>.62**2)return false;
 return t-Math.sqrt((.62**2-miss2)/v2)<=Math.min(q.life,.17)
}
export function step34(p,rx,rz,side){
 const pos=s=>[Math.max(-3.3,Math.min(3.3,p.x+rx*s*2.35)),Math.max(-5,Math.min(8,p.z+rz*s*2.35))];
 const a=pos(side),b=pos(-side),dist=([x,z])=>Math.hypot(x-p.x,z-p.z);
 return dist(a)<.65&&dist(b)>dist(a)?b:a
}
