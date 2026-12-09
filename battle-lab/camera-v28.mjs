import {norm,sub,cross,dot} from './world-v14.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
export function updateCamera({active,player,enemy,camera,target,aspect,fx},dt){
 const dx=enemy.x-player.x,dz=enemy.z-player.z,d=Math.hypot(dx,dz)||.001,ux=dx/d,uz=dz/d;
 // Over-the-shoulder, with enough lateral offset to preserve both silhouettes.
 const rearX=-ux,rearZ=-uz,rightX=-uz,rightZ=ux;
 const close=clamp((4-d)/3,0,1),radius=3.2+.45*close,side=1.70+.75*close;
 const desired=[player.x+rearX*radius+rightX*side,2.20+.30*close,player.z+rearZ*radius+rightZ*side];
 const look=[mix(player.x,enemy.x,.47),.94,mix(player.z,enemy.z,.47)];
 // The special move moves closer to the attacker only during preparation.
 const superU=active?.kind==='super'?active.t/active.dur:-1;
 if(superU>=0&&superU<.30){const w=Math.sin(superU/.30*Math.PI)*.65;desired[0]+=rightX*w;desired[2]+=rightZ*w;look[0]=mix(look[0],player.x,w*.4);look[2]=mix(look[2],player.z,w*.4);}
 const k=1-Math.exp(-Math.max(0,dt)*4.5),h=1-Math.exp(-Math.max(0,dt)*5.5);
 camera=camera.map((v,i)=>mix(v,desired[i],k));target=target.map((v,i)=>mix(v,look[i],h));
 const view=norm(sub(camera,target)),right=norm(cross([0,1,0],view)),up=cross(view,right),tv=Math.tan(Math.PI/6.3),th=tv*Math.max(.2,aspect);
 let extra=0;
 for(const f of [player,enemy])for(const height of [.02,1.8]){
  const rel=sub([f.x,height,f.z],camera),depth=-dot(rel,view);
  // Reserve the HUD at top and cards at bottom, without forcing a distant overview.
  extra=Math.max(extra,(Math.abs(dot(rel,right))+.37)/(th*.91)-depth,(Math.abs(dot(rel,up))+.08)/(tv*.61)-depth);
 }
 camera=camera.map((v,i)=>v+view[i]*Math.max(0,extra));
 const hit=fx.find(f=>f.actual&&f.t<.10);if(hit){const shake=Math.sin(hit.t*105)*(1-hit.t/.10)*.025;camera[0]+=right[0]*shake;camera[2]+=right[2]*shake;}
 return {camera,target,phase:superU>=0&&superU<.30?'PREPARAÇÃO':''};
}
