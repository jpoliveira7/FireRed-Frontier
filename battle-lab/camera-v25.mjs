import {norm,sub,cross,dot} from './world-v14.mjs';
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
export function updateCamera({active,player,enemy,camera,target,aspect,fx},dt){
 const dx=enemy.x-player.x,dz=enemy.z-player.z,d=Math.hypot(dx,dz)||.01,mid=[(player.x+enemy.x)/2,.82,(player.z+enemy.z)/2];
 // Stable three-quarter view on one side of the battle axis. Avoid orbiting with attacks.
 const close=clamp((5.5-d)/4),angle=mix(.24,.56,close),back=[Math.sin(angle),0,Math.cos(angle)],radius=4.3+d*.57;
 const desired=[mid[0]+back[0]*radius,1.90+d*.16,mid[2]+back[2]*radius],look=mid;
 const k=1-Math.exp(-Math.max(0,dt)*5.5);camera=camera.map((v,i)=>mix(v,desired[i],k));target=target.map((v,i)=>mix(v,look[i],k));
 const view=norm(sub(camera,target)),right=norm(cross([0,1,0],view)),up=cross(view,right),tv=Math.tan(Math.PI/6.3),th=tv*Math.max(.2,aspect);let extra=0;
 for(const f of [player,enemy])for(const h of [.02,1.8]){const rel=sub([f.x,h,f.z],camera),depth=-dot(rel,view);extra=Math.max(extra,(Math.abs(dot(rel,right))+.48)/(th*.90)-depth,(Math.abs(dot(rel,up))+.1)/(tv*.67)-depth);}
 camera=camera.map((v,i)=>v+view[i]*Math.max(0,extra));const impact=fx.find(f=>f.actual&&f.t<.09);if(impact)camera[1]+=.018*Math.sin(impact.t*110)*(1-impact.t/.09);
 return {camera,target,phase:active?.kind==='super'&&active.t/active.dur<.32?'PREPARAÇÃO':''};
}