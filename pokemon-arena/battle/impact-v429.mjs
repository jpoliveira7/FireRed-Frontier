import {reaction395} from './view-v395.mjs?v=603000';

export function latestContact(fx,side=null,limit=Infinity){
 for(let i=fx.length-1;i>=0;i--){
  const f=fx[i];
  if(f.actual&&f.t>=0&&f.t<limit&&(side===null||(f.kind==='enemy')===side))return f;
 }
}
export function force429(f){
 if(!f?.actual)return 0;
 if(!Number.isFinite(f.loss)||!(f.maxHP>0))return 1;
 const fraction=Math.max(0,Math.min(1,f.loss/f.maxHP));
 const strength=.58+Math.min(.78,3.8*fraction)+Math.min(3,f.chainStep||0)*.035;
 return Math.min(1.38,strength)*(f.blocked?.68:1);
}
export function recoil429(f,reduce){
 if(!f?.actual)return 0;
 const k=force429(f),kind=f.melee?'basic':f.kind;
 const t=f.t/(.82+.18*k);
 return Math.min(.76,reaction395(t,kind)*k)*(reduce?.35:1);
}
export function contactFan(f,y,c,low,line){
 if(!f.actual||!f.melee||f.t<0||f.t>=.19||f.blocked)return;
 const u=f.t/.19,k=force429(f),n=low?4:8;
 const dx=f.x-f.fromX,dz=f.z-f.fromZ,d=Math.hypot(dx,dz);
 if(!(d>.001))return;
 const ux=dx/d,uz=dz/d;
 for(let j=0;j<n;j++){
  const theta=(j+.5)*2*Math.PI/n,side=Math.cos(theta),up=Math.sin(theta);
  const point=r=>[f.x+r*(ux*.6-uz*side),Math.max(.04,y+r*up),f.z+r*(uz*.6+ux*side)];
  const r=(.06+.64*u)*k;
  line(point(r),point(r+(.24+.09*(j%2))*(1-u)*k),c[j%3],.94*(1-u)**2);
 }
}

// Overlapping contact reactions must not snap back to zero at a new strike.
export function combinedRecoil603(fx,side,reduce){
 let value=0;for(let i=fx.length-1;i>=0;i--){const f=fx[i];if(f.actual&&f.t>=0&&f.t<.5&&(f.kind==='enemy')===side)value=Math.max(value,recoil429(f,reduce));}
 return value;
}
