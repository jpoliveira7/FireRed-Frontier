import {flightHeight} from './trajectory-v427.mjs?v=427000';
// Visual-only geometry. No writes to simulation, positions, collision or timers.
export function cinematicStrike4258(a,p,e,shots,low,emit,line,height=1.4,width=1,targetHeight=height){
 const type=a?.type,kind=a?.kind,types=['electric','fire','water','grass','ice','psychic','flying','dragon'];
 if(!types.includes(type)||!['shot','bolt'].includes(kind))return false;
 const s=shots?.find(v=>!v.dead&&Number.isFinite(v.x)&&Number.isFinite(v.z));if(!s||a.hit)return false;
 const scale=Math.max(.65,Math.min(1.25,Math.sqrt(Math.max(.1,height)*Math.max(.1,width))*.85)),dx=s.x-p.x,dz=s.z-p.z,dist=Math.hypot(dx,dz),v=Math.hypot(s.vx||0,s.vz||0),ux=dist>.035?dx/dist:v?(s.vx||0)/v:0,uz=dist>.035?dz/dist:v?(s.vz||0)/v:1;
 if(dist<.035)return false;
 const n=low?6:11,t=Number.isFinite(a.t)?a.t:0,yAt=flightHeight(p,e,s,height,targetHeight),len=Math.min(dist,Math.max(1.3,scale*3.4)),R=scale;
 const at=(u,side=0,up=0)=>[s.x-ux*len*(1-u)-uz*side*R,Math.max(.04,yAt(len*(1-u))+up*R),s.z-uz*len*(1-u)+ux*side*R];
 const L=(a,b,c,r)=>{if(Math.hypot(...a.map((x,i)=>x-b[i]))>1e-5)line(a,b,c,r*R)};
 const E=(a,x,y,z,c,alpha)=>emit(a,[x*R,y*R,z*R],c,alpha);
 const colors={electric:[[1,.64,.04],[1,.94,.46],[1,1,.85]],fire:[[.92,.17,.025],[1,.48,.055],[1,.83,.29]],water:[[.035,.34,.92],[.12,.73,1],[.72,.97,1]],grass:[[.09,.46,.075],[.35,.86,.12],[.79,1,.43]],ice:[[.14,.62,.94],[.56,.91,1],[.91,1,1]],psychic:[[.58,.13,.92],[1,.29,.8],[1,.79,.98]],flying:[[.23,.67,.91],[.67,.9,1],[.95,1,1]],dragon:[[.31,.13,.84],[.75,.34,1],[1,.69,.8]]};
 const [dark,c,bright]=colors[type];
 // The front stays on the simulated projectile. Only its wake changes.
 if(a.motif==='beam'){
  L(at(0),at(1),dark,.118);L(at(0),at(1),bright,.044);
  for(let j=0;j<2;j++){
   let prev=at(0);
   for(let i=1;i<=n;i++){
    const u=i/n,q=u*9-t*17+j*Math.PI,w=.18*Math.sin(Math.PI*u);
    const pt=at(u,w*Math.cos(q),w*Math.sin(q));L(prev,pt,c,.032);prev=pt;
   }
  }
 }else if(a.motif==='slash'){
  for(let j=-1;j<=1;j++){
   let prev=at(.52,-.52,j*.16-.25);
   for(let i=1;i<=n;i++){
    const u=i/n,pt=at(.52+.48*Math.sin(Math.PI*u),1.04*u-.52,j*.16+.5*u-.25);
    L(prev,pt,j?c:bright,.018+.043*Math.sin(Math.PI*u));prev=pt;
   }
  }
 }else if(a.motif==='pulse'||a.motif==='orb'){
  const orb=a.motif==='orb',steps=low?6:10;
  for(let j=0;j<3;j++){
   const u=orb?.85:.22+.36*j,r=orb?.23:.12+.32*u;
   const point=q=>at(u+(orb?.14*Math.sin(q)*Math.sin(j*2.1):0),r*Math.cos(q),r*Math.sin(q)*(orb?Math.cos(j*2.1):1));
   let prev=point(t*5);
   for(let i=1;i<=steps;i++){const pt=point(t*5+i*2*Math.PI/steps);L(prev,pt,j===1?bright:c,.035);prev=pt}
  }
  L(at(0),at(1),dark,.063);
 }else if(type==='electric'){
  let prev=at(0);for(let i=1;i<=n;i++){const u=i/n,w=Math.sin(u*Math.PI),pt=at(u,Math.sin(i*12.7+t*36)*.34*w,Math.cos(i*8.3+t*29)*.28*w);L(prev,pt,dark,.115);L(prev,pt,bright,.047);if(i%2===0&&i<n){const b=at(Math.min(1,u+.17),Math.sin(i*3.7+t*12)*.62*w,Math.cos(i*2.7+t*16)*.51*w);L(pt,b,c,.036)}prev=pt;}
 }else if(type==='fire'||type==='dragon'){
  for(let i=0;i<n;i++){const u=(i+.5)/n,w=.17+.38*Math.sin(u*Math.PI),q=i*2.4+t*19;const start=at(Math.max(0,u-.22),Math.sin(q)*w*.45,Math.cos(q)*w*.38),end=at(Math.min(1,u+.10),Math.sin(q+.8)*w,Math.cos(q+.8)*w+.10);L(start,end,i%2?c:dark,.095+.065*Math.sin(u*Math.PI));E(end,.07,.11,.07,i%3?c:bright,.72);if(i%3===0)L(at(Math.max(0,u-.15)),at(u),bright,.058);}
 }else if(type==='water'){
  L(at(0),at(1),dark,.17);L(at(0),at(1),c,.105);
  for(let i=0;i<n;i++){const u=i/n,q=u*12+t*21,w=.19+.12*Math.sin(u*Math.PI),start=at(u,Math.sin(q)*w,Math.cos(q)*w),end=at(Math.min(1,u+.23),Math.sin(q+1.4)*w,Math.cos(q+1.4)*w);L(start,end,bright,.042);E(end,.04,.055,.04,c,.68);}
 }else if(type==='grass'||type==='ice'){
  for(let i=0;i<n;i++){const u=(i+.5)/n,q=i*2.4+t*10,w=.28*Math.sin(q),y=.26*Math.cos(q),a=at(Math.max(0,u-.12),w,y),b=at(u,w-.17,y+.12),d=at(Math.min(1,u+.13),w,y),f=at(u,w+.17,y-.1);L(a,b,c,.045);L(b,d,bright,.035);L(d,f,c,.045);L(f,a,dark,.04);L(a,d,type==='ice'?bright:c,.052);}
 }else{
  const k=low?6:10;for(let j=0;j<(low?3:5);j++){const u=(j+1)/(low?4:6),r=.14+.25*u;let prev=at(u,r,0);for(let i=1;i<=k;i++){const q=i*2*Math.PI/k+t*4,pt=at(u,Math.cos(q)*r,Math.sin(q)*r);L(prev,pt,j%2?bright:c,.04);prev=pt;}}L(at(0),at(1),dark,.07);
 }
 return true;
}
