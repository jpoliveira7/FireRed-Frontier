import * as T from 'three';
import {flightHeight} from './trajectory-v427.mjs?v=427000';
const tau=2*Math.PI;
export function createTrails(scene){
 const geo=new T.BufferGeometry(),positions=new Float32Array(3*25*2*3),colors=new Float32Array(positions.length);
 const attribute=a=>new T.BufferAttribute(a,3).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',attribute(positions));geo.setAttribute('color',attribute(colors));
 const indices=[];
 for(let i=0;i<3;i++)for(let j=0;j<24;j++){
  const k=2*(i*25+j);indices.push(k,k+1,k+2,k+1,k+3,k+2);
 }
 geo.setIndex(indices);
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.75,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));
 mesh.material.forceSinglePass=true;mesh.visible=false;mesh.frustumCulled=false;scene.add(mesh);
 const tint=new T.Color();
 function draw(s,shot,color,low){
  mesh.visible=false;
  if(!shot||shot.dead||!s||s.reduceMotion||s.sequence||s.active?.hit)return;
  const {player:b,enemy:e,playerHeight:H=1,enemyHeight:E=1,active:a}=s;
  const type=a?.signature||'beam',velocity=Math.hypot(shot.vx,shot.vz);
  if(!(velocity>.001)||!Number.isFinite(shot.x+shot.z+velocity))return;
  const dx=shot.vx/velocity,dz=shot.vz/velocity,travel=Math.hypot(shot.x-b.x,shot.z-b.z);
  const reach=Math.min(travel,type==='beam'?1.48:type==='comet'?1.38:type==='orbit'?1.06:1.18);
  if(!(reach>.025))return;
  const getY=flightHeight(b,e,shot,H,E),phase=(a?.t||0)*8;
  const radius=Math.max(.18,Math.min(.64,H*.34)),count=low?2:3;
  tint.setHex(color);
  for(let strand=0;strand<count;strand++){
   for(let j=0;j<=24;j++){
    const u=j/24,k=1-u,d=reach*u,theta=phase+tau*(strand/count+u*1.17);
    let x=0,y=0,w=.055,twist=theta;
    if(type==='spiral'){x=Math.sin(theta)*.74;y=Math.cos(theta)*.74;w=.21}
    else if(type==='vortex'){x=Math.sin(theta*1.7)*(.29+.64*u);y=Math.cos(theta*1.7)*(.29+.64*u);w=.26}
    else if(type==='orbit'){x=Math.sin(theta);y=Math.sin(theta*2)*.49;w=.11}
    else if(type==='storm'){x=Math.sin(j*23+strand*8+phase)*.54;y=Math.cos(j*11+strand*3-phase)*.55;w=.1;twist=.65}
    else if(type==='slashes'){x=(strand-(count-1)*.5)*.57;y=(1.13-2.26*u*u)*Math.sin(Math.PI*u);twist=.36;w=.23}
    else if(type==='comet'){x=Math.cos(strand*tau/count)*k;y=Math.sin(strand*tau/count)*k+.13*u;w=.36*k}
    else {x=.22*Math.cos(strand*tau/count);y=.22*Math.sin(strand*tau/count);twist=strand*tau/count;w=.17}
    const fade=Math.sqrt(k)*Math.min(1,travel/.46),lum=fade*(strand===0?1.12:.7);
    for(let edge=0;edge<2;edge++){
     const side=(edge?1:-1)*w*fade,offset=(x+side*Math.cos(twist))*radius;
     const i=((strand*25+j)*2+edge)*3;
     positions[i]=shot.x-dx*d+dz*offset;
     positions[i+1]=Math.max(.035,getY(d)+(y+side*Math.sin(twist))*radius);
     positions[i+2]=shot.z-dz*d-dx*offset;
     colors[i]=lum*(tint.r+.055);colors[i+1]=lum*(tint.g+.055);colors[i+2]=lum*(tint.b+.055);
    }
   }
  }
  geo.setDrawRange(0,count*24*6);geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true;mesh.visible=true;
 }
 return {mesh,draw};
}
