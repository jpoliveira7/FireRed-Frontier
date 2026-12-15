// V25.3.0 — deterministic movement and boundary-aware collision resolution.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const PB=[-3.3,3.3,-5,8],EB=[-3.3,3.3,-6.5,6.1];
export function ease(t){t=clamp(t,0,1);return t*t*(3-2*t)}
export function advanceMotion(p,dt,dodge=false){const dx=p.tx-p.x,dz=p.tz-p.z,d=Math.hypot(dx,dz);if(d<=.008){p.x=p.tx;p.z=p.tz;return}const speed=dodge?5:2.65,step=Math.min(d,Math.max(0,dt)*speed*(dodge?1:Math.max(.35,Math.min(1,d/.32))));p.x+=dx/d*step;p.z+=dz/d*step}
export function separateFighters(p,e,min){let dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz);if(d>=min-1e-8)return false;const px=p.x,pz=p.z,ex=e.x,ez=e.z;let a=d>1e-7?Math.atan2(dz,dx):Math.PI/2,best=null;for(const turn of [0,.25,-.25,.5,-.5,1,-1,1.5,-1.5,2,-2,Math.PI]){const ux=Math.cos(a+turn),uz=Math.sin(a+turn);let x=clamp(px-ux*min,EB[0],EB[1]),z=clamp(pz-uz*min,EB[2],EB[3]);let xx=clamp(x+ux*min,PB[0],PB[1]),zz=clamp(z+uz*min,PB[2],PB[3]);if(Math.hypot(xx-x,zz-z)<min-1e-7)continue;const cost=4*Math.hypot(xx-px,zz-pz)+Math.hypot(x-ex,z-ez);if(!best||cost<best.cost)best={x,z,xx,zz,cost};}if(!best)return false;p.x=best.xx;p.z=best.zz;e.x=best.x;e.z=best.z;if(Math.hypot(p.x-px,p.z-pz)>1e-7){p.tx=p.x;p.tz=p.z}if(Math.hypot(e.x-ex,e.z-ez)>1e-7){e.tx=e.x;e.tz=e.z}return true}

// 60.3: continuous attack trajectory; contact is held only until the final strike resolves.
export function meleePath603(a,f,spacing,link=false){
 const dx=a.from[0]-a.aim[0],dz=a.from[1]-a.aim[1],dist=Math.hypot(dx,dz)||1,ux=dx/dist,uz=dz/dist;
 const back=a.kind==='basic'?.30:.46,hitAt=a.strikes?.[0]?.at??.54,lastAt=a.strikes?.at(-1)?.at??hitAt,reach=spacing.contact+.03;
 const bx=a.from[0]+ux*back,bz=a.from[1]+uz*back,tx=a.aim[0]+ux*reach,tz=a.aim[1]+uz*reach;
 const mix=(x,y,k)=>x+(y-x)*k;let x,z;
 if(f<.20){const k=ease(f/.20);x=mix(a.from[0],bx,k);z=mix(a.from[1],bz,k);}
 else if(f<hitAt){const k=ease((f-.20)/Math.max(.001,hitAt-.20));x=mix(bx,tx,k);z=mix(bz,tz,k);}
 else {const k=!a.hit||link?0:ease((f-lastAt)/Math.max(.001,1-lastAt));x=tx+ux*(spacing.idle-spacing.contact)*k;z=tz+uz*(spacing.idle-spacing.contact)*k;}
 return [clamp(x,PB[0],PB[1]),clamp(z,PB[2],PB[3])];
}

// Faster attack choreography; preserve defense and ultimate timing, damage, cooldowns and energy costs.
export function attackDuration6801(action){switch(action.kind){case 'basic':return .70;case 'rush':return .94;case 'shot':return action.dur*.86;case 'bolt':return action.dur*.88;default:return action.dur;}}
