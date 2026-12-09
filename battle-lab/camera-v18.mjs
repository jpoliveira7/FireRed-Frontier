import {updateCamera as baseCamera} from './camera-v14.mjs';
import {norm,sub,cross,dot} from './world-v14.mjs';
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
export function updateCamera(s,dt){
 const a=s.active,p=s.player,e=s.enemy,kind=a?.kind,progress=a?clamp(a.t/a.dur):0;
 const base=baseCamera({...s,fx:[]},dt),dx=e.x-p.x,dz=e.z-p.z,dist=Math.hypot(dx,dz)||1,ux=dx/dist,uz=dz/dist;
 let w=0,shot=base.camera,look=base.target,phase='';
 // Character close-up is deliberately confined to the special's wind-up.
 if(kind==='super'&&progress<.32){w=smooth(progress/.07)*smooth((.32-progress)/.09);shot=[p.x+uz*2.15+ux*2.7,1.65,p.z-ux*2.15+uz*2.7];look=[p.x,.88,p.z];phase='PREPARAÇÃO';}
 else if(kind==='super'&&progress<.75){w=.62*smooth((progress-.32)/.10)*smooth((.75-progress)/.13);shot=[(p.x+e.x)/2+uz*4.2-ux*.9,2.4,(p.z+e.z)/2-ux*4.2-uz*.9];look=[mix(p.x,e.x,.58),.88,mix(p.z,e.z,.58)];phase='TROVÃO SUPREMO';}
 else if(kind==='bolt'||kind==='shot'){w=(kind==='bolt'?.34:.17)*Math.sin(progress*Math.PI);shot=[p.x+uz*2.5-ux*4.4,2.15,p.z-ux*2.5-uz*4.4];look=[mix(p.x,e.x,.45),.92,mix(p.z,e.z,.45)];}
 else if(kind==='rush'||kind==='basic'){w=(kind==='rush'?.55:.32)*Math.sin(progress*Math.PI);shot=[(p.x+e.x)/2+uz*3.4-ux*1.1,1.85,(p.z+e.z)/2-ux*3.4-uz*1.1];look=[(p.x+e.x)/2,.85,(p.z+e.z)/2];}
 let camera=base.camera.map((v,i)=>mix(v,shot[i],w)),target=base.target.map((v,i)=>mix(v,look[i],w));
 // Keep both fighters inside safe battle frame except explicit cinematic wind-up.
 if(!(kind==='super'&&progress<.32&&w>.35)){const back=norm(sub(camera,target)),right=norm(cross([0,1,0],back)),up=cross(back,right),tv=Math.tan(Math.PI/6.3),th=tv*Math.max(.2,s.aspect);let extra=0;for(const f of [p,e])for(const h of [.03,1.9]){const rel=sub([f.x,h,f.z],camera),depth=-dot(rel,back);extra=Math.max(extra,(Math.abs(dot(rel,right))+.74)/(th*.88)-depth,(Math.abs(dot(rel,up))+.12)/(tv*.73)-depth);}camera=camera.map((v,i)=>v+back[i]*Math.max(0,extra));}
 const f=s.fx.find(v=>v.actual&&v.t<.15);if(f){const k=(1-f.t/.15)*(f.kind==='super'?.075:.026);camera[0]+=Math.sin(f.t*145)*k;camera[1]+=Math.cos(f.t*110)*k*.4;}
 return {camera,target,phase};
}