import * as T from 'three';
const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x));
export function koShot(q,quiet){
 if(quiet||q?.kind!=='ko'||!(q.duration>0))return q;
 const u=clamp(q.t/q.duration);
 return {...q,t:q.duration*(u-.57*u*(1-u)*(1-u))};
}
export function forceScale(f){
 const ratio=f.maxHP>0&&Number.isFinite(f.loss)?clamp(f.loss/f.maxHP):.08;
 return (f.kind==='super'?1.26:.62)*(.82+Math.min(.48,ratio*2.25));
}
export function shockAt(s){
 if(!s||s.reduceMotion||s.sequence)return null;
 let best=null,weight=0;
 for(const f of s.fx||[]){
  if(!f.actual||f.blocked||!(f.t>=0&&f.t<.85)||!Number.isFinite(f.x+f.z))continue;
  const w=forceScale(f)*(1-f.t/.85);
  if(w>weight){weight=w;best=f}
 }
 return best;
}
export function createImpactMesh(scene){
 const geo=new T.BufferGeometry(),cap=4096,xyz=new Float32Array(cap*3),rgba=new Float32Array(cap*4),col=new T.Color();
 for(const [key,data,n] of [['position',xyz,3],['color',rgba,4]])geo.setAttribute(key,new T.BufferAttribute(data,n).setUsage(T.DynamicDrawUsage));
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false});
 mat.forceSinglePass=true;
 const mesh=new T.Mesh(geo,mat);mesh.name='element-contact';mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
 let n=0;
 function vertex(p,c,a){
  col.setHex(c);col.toArray(rgba,n*4);rgba[n*4+3]=clamp(a);xyz.set(p,n*3);n++;
 }
 function tri(p,q,r,c,a,b=a,d=a){
  if(n+3>cap)return;
  vertex(p,c,a);vertex(q,c,b);vertex(r,c,d);
 }
 function quad(p,q,r,s,c,a,b){
  tri(p,q,r,c,a,a,b);tri(q,s,r,c,a,b,b);
 }
 function draw(marks,low){
  n=0;
  for(const m of marks){
   const t=m.age,S=m.size,type=m.type;
   if(!(t>=0&&t<1.12)||!S)continue;
   const {x,z}=m.mesh.position,N=low?10:20,at=(a,r,y)=>[x+S*r*Math.sin(a),.029+S*y,z+S*r*Math.cos(a)];
   if(type==='water'&&t<.62){
    const u=t/.62,r=.13+1.23*(1-(1-u)**2),h=Math.sin(Math.PI*u);
    const crest=a=>at(a,r+.11*h,h*(.31+.14*Math.sin(5*a+u*5)+.09*Math.cos(8*a)));
    for(let i=0;i<N;i++){
     const a=tau*i/N,b=tau*(i+1)/N;
     quad(at(a,r-.19,0),at(b,r-.19,0),crest(a),crest(b),0x38afff,.12*(1-u),.84*(1-u));
     quad(crest(a),crest(b),at(a,r+.21*h,.13*h),at(b,r+.21*h,.13*h),0xe8ffff,.94*(1-u),0);
    }
   }else if(type==='fire'){
    for(let i=0;i<N;i++){
     const a=i*2.39996,u=(t*2.35+i*.173)%1,r=.22+.4*(i%4)/4+.12*u;
     const fade=Math.sin(Math.PI*u)*(1-clamp(t/.78)),h=(.28+.76*u)*(1-clamp(t/.82));
     if(fade>.01){
      const tip=at(a+.4*Math.sin(13*t+i),r-.09,h);
      tri(at(a-.32,r,.02),at(a+.32,r,.02),tip,0xff4810,fade,fade,0);
      tri(at(a-.16,r,.03),at(a+.16,r,.03),at(a+.1,r,.62*h),0xffcf53,fade,fade,.08*fade);
     }
     if(!low&&i%2===0&&t>.12){
      const k=(t-.12),p=at(a,.35+k*.35,.25+k*(.8+.04*i)),w=S*(.06+.21*k);
      for(let j=0;j<6;j++){
       const edge=v=>[p[0]+w*Math.cos(v),p[1]+w*Math.sin(v),p[2]+w*Math.cos(v)*.46];
       tri(p,edge(j*tau/6),edge((j+1)*tau/6),0x544d49,.32*Math.sin(k*Math.PI),0,0);
      }
     }
    }
   }else if(type==='electric'&&t<.38){
    const u=t/.38,seed=Math.floor(t*22),fade=.96*(1-u);
    for(let i=0;i<(low?3:6);i++){
     const a=i*2.4+.24*seed;
     let prev=at(a,.04,.48);
     for(let j=1;j<=7;j++){
      const v=j/7,r=.14+v*.94,ang=a+.19*Math.sin(17*j+i+seed),p=at(ang,r,.48*(1-v)+.19*Math.abs(Math.sin(j*13+i))*(1-v));
      const off=b=>[b[0]+.018*S,b[1]+.029*S,b[2]-.01*S];
      quad(prev,off(prev),p,off(p),0xffed62,fade,fade);
      if(j===3||j===5)tri(p,off(p),at(ang+.38,r+.32,.05),0xfff6bd,fade,fade,.12);
      prev=p;
     }
    }
   }else if(type==='ice'||type==='ground'||type==='rock'){
    const ice=type==='ice',u=clamp(t/(ice?.94:.65)),fade=clamp((1-u)*3);
    if(u>=1)continue;
    for(let i=0;i<N;i++){
     const a=i*2.4,r=.28+.64*(i%5)/5,grow=clamp((u-r*.23)*5),split=clamp((u-.52)*2.1);
     if(!grow)continue;
     const d=r+split*.51,y=split*(1-split)*.86,w=.17*grow*fade;
     const top=at(a+.12*split,d+.16*grow,y+grow*(ice?.68:.27)*(.5+.5*Math.sin(i*17)**2)*fade);
     const left=at(a-w,d,y),mid=at(a,d+w,y),right=at(a+w,d,y);
     tri(left,mid,top,ice?0x87dcff:0x795941,fade);
     tri(mid,right,top,ice?0xdfedff:0xbb9060,fade);
     if(!ice&&!low){const p=at(a,d+.2,.08+.26*u);tri(p,at(a-.33,d+.5,.01),at(a+.33,d+.38,.29),0xbd9a76,.43*fade,0,0)}
    }
   }
  }
  geo.setDrawRange(0,n);mesh.visible=n>0;
  if(n)for(const a of Object.values(geo.attributes)){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}
 }
 return {mesh,draw};
}
export function koDelta(q,dt,quiet){
 if(quiet||q?.kind!=='ko'||dt<=0||!(q.duration>0))return dt;
 const a=clamp((q.t-dt)/q.duration),b=clamp(q.t/q.duration);
 return dt*(1-.57*(1-2*(a+b)+a*a+a*b+b*b));
}
export function cameraKO(shot,quiet){
 if(quiet)return shot;
 const [x,y,z]=shot.camera,[tx,ty,tz]=shot.target,u=clamp(shot.u),angle=.38*u,dist=1-.12*Math.sin(Math.PI*u);
 const c=Math.cos(angle)*dist,s=Math.sin(angle)*dist;
 return {...shot,camera:[tx+c*(x-tx)-s*(z-tz),y+.34*u,tz+s*(x-tx)+c*(z-tz)]};
}
