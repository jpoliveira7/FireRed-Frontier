// Original battle choreography. The timeline observes the real attack/projectile;
// it never applies damage, alters hitboxes or changes the action duration.
const clamp=x=>Math.max(0,Math.min(1,x)),TAU=2*Math.PI;
const speciesArt={
 52:[.98,.83,1.66],183:[1.22,.84,1.18],
 4:[.72,.75,1.7],6:[1.35,1.12,.8],25:[.72,.75,2.0],68:[1.28,1.1,1.35],150:[1.1,1.6,.8],151:[.92,1.52,1.35],384:[1.52,1.82,1.2],248:[1.45,.46,.65],448:[1.04,1.03,1.5],887:[1.35,1.42,1.8],959:[1.35,1.22,.75],1000:[1.08,1.65,1.8],
 156:[.82,.8,1.5],194:[.67,.48,1.1],242:[1.3,.85,.65],296:[.9,.9,1.15],331:[.74,1.02,1.25],333:[.83,1.5,1.1],335:[1.07,1.05,1.7],447:[.82,.78,1.45],637:[1.46,1.8,1.25]
};
const cache=new Map();
export function ultimateProfile392(species,style,type){
 const key=species+'|'+style+'|'+type;
 if(cache.has(key))return cache.get(key);
 const id=Number(species)||0,seed=((id*2654435761)>>>0)/4294967296;
 const [width,height,tempo]=speciesArt[id]||[.84+(id%11)*.051,.72+(id%7)*.125,.86+(id%9)*.10];
 const p=Object.freeze({width,height,tempo,seed,spin:id%2?1:-1,style,type,angle:seed*TAU});
 cache.set(key,p);return p;
}
function signature597(f,u,w,h,low,emit,line){
 const dx=f.x-f.fromX,dz=f.z-f.fromZ,d=Math.hypot(dx,dz);
 if(!(d>.001))return false;
 const s=Math.max(.31,Math.min(1.6,w*.75+h*.22)),k=1-u;
 const at=(x,y,z)=>[f.x+s*(dx*z-dz*x)/d,Math.max(.04,h*.52+y*s),f.z+s*(dz*z+dx*x)/d];
 if(f.species===52){
  // Two crossed sweeps, each made of three curved claw marks.
  for(const side of [1,-1]){
   const t=clamp((u-(side===1?0:.26))/.74);
   if(t<=0||t>=1)continue;
   const head=1-(1-t)**3,tail=clamp((t-.35)/.65)**2,n=low?3:5;
   for(let j=-1;j<=1;j++){
    const path=q=>at(side*(q*2-1)+j*.17,.84-q*1.52+j*.14,-.38-.4*Math.sin(q*Math.PI));
    let p=path(tail);
    for(let i=1;i<=n;i++){
     const next=path(tail+(head-tail)*i/n);
     line(p,next,j?[1,.57,.11]:[1,.96,.71],s*(j?.028:.044)*Math.sin(t*Math.PI));p=next;
    }
    emit(p,[.064,.064,.064],[1,.85,.39],1-t);
   }
  }
  return true;
 }
 if(f.species===183){
  const n=low?9:17;
  for(let i=0;i<n;i++){
   const a=TAU*i/n+u*2.7,r=.42+1.12*u,top=Math.sin(Math.PI*u)*(.68+.21*Math.sin(a*3));
   const p=at(r*Math.cos(a),top-.38,r*Math.sin(a)),q=at(r*Math.cos(a+.23),top-.24,r*Math.sin(a+.23));
   line(p,q,[.16,.83,1],.043*s*k);
   emit(q,[.079*s*k,.12*s*k,.079*s*k],i%3?[.66,.97,1]:[1,.65,.95],k);
  }
  return true;
 }
 return false;
}
export function ultimateStage392(a){
 if(!a||a.kind!=='super')return null;
 if(a.hit)return 'recover';
 return a.launched?'release':'charge';
}
// World-space emitter. Two bounded batches, one for the active attack and one
// for the most recent confirmed impact. All geometry is drawn by the game renderer.
export function choreograph392(a,p,shots,hits,low,emit,line,color,dimensions={}){
 const count=low?8:14,stage=ultimateStage392(a),q=shots.find(x=>!x.dead);
 if(stage==='charge'||stage==='release'&&q){
  const profile=ultimateProfile392(a.species,a.signature,a.type),{tempo,angle,spin,style}=profile,width=profile.width*Math.max(.08,Math.min(3,Number.isFinite(dimensions.casterWidth)?dimensions.casterWidth:1)),height=Math.max(.08,Math.min(12,Number.isFinite(dimensions.casterHeight)?dimensions.casterHeight:profile.height)),c=color(a.type),u=clamp(a.t/a.dur),charge=stage==='charge';
  const o=charge?p:q,v=charge?clamp(u/.42):clamp(1-q.life/1.6),strength=charge?.3+.7*v:.95;
  const facing=charge?Math.atan2((a.aim?.[1]??p.z)-p.z,(a.aim?.[0]??p.x)-p.x):Math.atan2(q.vz,q.vx),dx=Math.cos(facing),dz=Math.sin(facing);
  const center=[o.x,charge?height*.58:(Number.isFinite(q.y)?Math.max(.035,q.y):height*.58),o.z],r=width*(charge?1.06-.68*v:.34);
  const at=(ang,rad,y)=>[center[0]+Math.cos(ang)*rad,y,center[2]+Math.sin(ang)*rad];
  for(let i=0;i<count;i++){
   const phase=i/count,theta=angle+phase*TAU+spin*u*TAU*tempo,y=height*(.42+.72*phase),k=.5+.5*Math.sin(theta*2);
   if(style==='storm'){
    const start=at(theta,r,y+height*.85),mid=at(theta+.16,r*.8,y+.3),end=at(theta-.12,r*.66,y);
    line(start,mid,c,.017*strength);line(mid,end,c,.012*strength);
   }else if(style==='slashes'){
    const start=at(theta,r,y-.13),end=at(theta+spin*.42,r*(charge?.86:.4),y+.19);line(start,end,c,.019*strength);
   }else if(style==='beam'){
    const a0=at(theta,r,height*.83),a1=[a0[0]-dx*.58,a0[1],a0[2]-dz*.58];line(a0,a1,c,.02*strength);
   }else if(style==='comet'){
    const a0=[center[0]-dx*phase*1.8+Math.cos(theta)*r,center[1]+phase*.65,center[2]-dz*phase*1.8+Math.sin(theta)*r];emit(a0,[.05,.065+.075*phase,.05],c,strength)
   }else if(style==='orbit'){
    emit(at(theta,r,height*(.86+.63*Math.sin(2*theta))),[.047,.047,.047],c,strength);
   }else if(style==='vortex'){
    line(at(theta,r*(.8+phase*.6),y*.7),at(theta+.42,r*(.8+phase*.6),y*.7+.13),c,.02*strength)
   }else {
    emit(at(theta,r,height*(.28+1.2*((phase+u*tempo)%1))),[.046,.09,.046],c,strength)
   }
  }
  // Rising energy core in the preparation shot, travelling core on release.
  const ri=(charge?.07+.17*v:.18)*width;
  emit([center[0]+(charge?dx*.24:0),center[1],center[2]+(charge?dz*.24:0)],[ri,ri,ri],c,.9);
 }
 const f=[...hits].reverse().find(x=>x.actual&&x.kind==='super'&&x.t>=0&&x.t<.48);
 if(!f)return;
 const profile=ultimateProfile392(f.species,f.signature,f.type),{style,angle,spin}=profile,width=profile.width*Math.max(.08,Math.min(3,Number.isFinite(dimensions.targetWidth)?dimensions.targetWidth:1)),height=Math.max(.08,Math.min(12,Number.isFinite(dimensions.targetHeight)?dimensions.targetHeight:profile.height)),c=color(f.type),u=f.t/.48,k=1-u,r=width*(.28+1.65*(1-k*k));
 if(!dimensions.reduced&&signature597(f,u,width,height,low,emit,line))return;
 for(let i=0;i<count;i++){
  const a0=i*TAU/count+angle+spin*u,dx=Math.cos(a0),dz=Math.sin(a0);
  const y=style==='storm'?height*(1.2-u):style==='vortex'?.22+u*.25:height*(.3+.5*Math.sin(u*Math.PI));
  const a=[f.x+r*dx,y,f.z+r*dz];
  if(style==='slashes'||style==='storm')line(a,[a[0]+dx*.3*k,y-.5*k,a[2]+dz*.3*k],c,.022*k);
  else if(style==='comet')emit(a,[.075*k,.09*k,.075*k],c,k);
  else{const a1=a0+TAU/count*.84;line(a,[f.x+r*Math.cos(a1),y,f.z+r*Math.sin(a1)],c,.035*k)}
 }
}
