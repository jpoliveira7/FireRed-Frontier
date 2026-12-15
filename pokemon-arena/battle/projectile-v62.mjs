import {flightHeight} from './trajectory-v427.mjs?v=427000';
const tau=2*Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// width, height, depth, trail, spread, orbit speed, lift, glow
export const projectileProfiles62=Object.freeze({
 fire:[.13,.23,.12,1.42,.27,12,.32,.76],water:[.085,.10,.27,1.55,.14,9,-.08,.12],
 grass:[.12,.045,.22,1.2,.31,7,.14,.08],electric:[.055,.065,.30,1.7,.34,21,.06,.65],
 ice:[.11,.22,.11,1.22,.13,4,.02,.28],rock:[.17,.16,.15,.78,.16,3,-.05,0],
 ground:[.16,.09,.19,1.2,.24,5,-.15,0],fighting:[.12,.16,.25,.90,.12,13,.02,.22],
 psychic:[.12,.12,.12,1.2,.42,8,.08,.44],ghost:[.11,.19,.12,1.4,.31,5,.24,.25],
 steel:[.09,.075,.29,1.2,.14,8,0,.2],dragon:[.13,.16,.25,1.52,.38,10,.08,.5],
 poison:[.14,.11,.14,1.15,.22,4,.12,.12],bug:[.08,.045,.23,1.1,.38,14,.12,.1],
 fairy:[.09,.12,.09,1.16,.36,9,.19,.42],normal:[.11,.11,.19,1,.12,6,0,.1],
 dark:[.13,.15,.16,1.35,.27,6,.05,.18],flying:[.16,.045,.25,1.5,.34,12,.12,.18]
});
for(const p of Object.values(projectileProfiles62))Object.freeze(p);
export function projectilePieces62(shot,origin,target,originHeight,targetHeight,time=0,low=false){
 if(!shot||shot.dead||(shot.life!=null&&(!Number.isFinite(shot.life)||shot.life<=0))||!origin||!target||![shot.x,shot.z,shot.vx,shot.vz,origin.x,origin.z,target.x,target.z].every(Number.isFinite))return [];
 const speed=Math.hypot(shot.vx,shot.vz);if(speed<.0001)return [];
 const type=Object.hasOwn(projectileProfiles62,shot.type)?shot.type:'normal',p=projectileProfiles62[type];
 const [w,h,depth,tail,spread,spin,lift,glow]=p,ux=shot.vx/speed,uz=shot.vz/speed,angle=Math.atan2(ux,uz);
 const height=flightHeight(origin,target,shot,originHeight,targetHeight),elapsed=Number.isFinite(time)?time:0;
 const distance=Math.hypot(shot.x-origin.x,shot.z-origin.z),reach=Math.min(tail,distance),big=shot.kind==='super'?1.45:1;
 const scale=big*clamp(Math.sqrt(Math.max(.15,Number.isFinite(originHeight)?originHeight:1)/1.2),.62,1.3);
 const count=low?7:15,out=[];
 for(let i=0;i<count;i++){
  const u=i/(count-1),fade=1-.76*u,d=reach*u,q=i*2.39996+elapsed*spin;
  if(i>0&&d<.025)continue;
  const envelope=Math.sin(Math.PI*u*.86),zig=type==='electric'?Math.sin(i*12.7+Math.floor(elapsed*18))*spread:Math.sin(q)*spread;
  const side=zig*envelope*scale,up=(Math.cos(q)*spread*.52+lift)*envelope*scale;
  const tilt=type==='grass'||type==='bug'||type==='flying'?Math.sin(q)*.65:type==='rock'?q*.32:type==='electric'?.12*Math.sin(q):.18*Math.cos(q);
  out.push({x:shot.x-ux*d+uz*side,y:Math.max(.055,height(d)+up),z:shot.z-uz*d-ux*side,w:w*scale*fade,h:h*scale*fade,depth:depth*scale*fade,angle:angle+tilt,lean:Math.PI/2+tilt,type,glow:glow*fade});
 }
 return out;
}
export function shotList62(s){
 const result=[];for(const p of s?.projectiles||[]){if(!p||p.dead||(p.life!=null&&(!Number.isFinite(p.life)||p.life<=0)))continue;result.push({shot:{...p,type:p.type||s.active?.type||s.playerType||'normal'},rival:false});if(result.length===2)break;}
 const e=s?.enemyAttack;if(e?.projectile&&!e.hit&&!e.projectile.dead&&(e.projectile.life==null||Number.isFinite(e.projectile.life)&&e.projectile.life>0))result.push({shot:{...e.projectile,type:e.projectile.type||s.enemyType||'normal',kind:e.kind==='power'?'super':'bolt'},rival:true});
 return result;
}
