import {arenaLife62,arenaLifeStep62} from './arena-life-v62.mjs?v=620004';
import * as T from 'three';
import {blocksSight395} from './view-v395.mjs';
const profiles=[["forest",5467704,8559445,11969403],["cave",4605527,7830170,11183849],["volcano",3746859,6897977,16738348],["lake",6125145,10266762,8571338],["beach",7702380,12825230,16245956],["ruins",6975320,11576203,8754003],["city",2635594,5598076,6744311],["snow",6651014,14150127,10277615],["swamp",3953475,7897691,10534763],["dojo",6898482,10845780,15318125],["lab",4610920,10271681,7072992],["desert",9332041,12819564,14992010],["castle",4274253,7627133,12028899],["sky",6388881,12044758,15122300],["power",3556683,7898753,16104776],["garden",4946246,9677413,15968698],["crystal",3294561,7111348,7727100],["eclipse",5060683,9270373,16032602],["astral",3949935,9016504,12101631]];
export function sceneryPlan(index,low=false){
 const id=Number.isInteger(index)&&index>=0&&index<profiles.length?index:0;
 const [kind,base,secondary,accent]=profiles[id],items=[];
 const rnd=(i,k)=>{const a=Math.sin((i+1)*127.1+(k+1)*311.7+id*67.3)*43758.5453;return a-Math.floor(a)};
 const add=(shape,color,x,y,z,sx,sy,sz,ry=0,tilt=0,glow=false)=>items.push({shape,color,x,y,z,sx,sy,sz,ry,tilt,glow});
 const count=low?8:16;
 for(let i=0;i<count;i++){
  const side=i%2?1:-1,z=-11+(Math.floor(i/2)+.5)*22/(count/2),x=side*(6.9+rnd(i,0)*2.1),a=rnd(i,1)*6.283,s=.65+rnd(i,2)*.75;
  const rock=(c,xx,zz,w,h,d)=>add('rock',c,xx,h*.36,zz,w,h,d,a);
  const blade=(c,xx,zz,h,angle)=>add('blade',c,xx,h*.46,zz,.11,h,.12,angle,.24);
  const panel=(c,xx,y,zz,w,h,d,g=false)=>add('box',c,xx,y,zz,w,h,d,0,0,g);
  const crystal=(c,xx,zz,h,g=false)=>add('crystal',c,xx,h*.48,zz,h*.25,h,h*.22,a,.12,g);
  if(['forest','lake','swamp','garden','beach'].includes(kind)){
   rock(secondary,x,z,.45*s,.25*s,.65*s);
   for(let j=0;j<(low?3:6);j++){
    const xx=x+Math.sin(j*2.4)*.36,zz=z+Math.cos(j*2.4)*.45;
    blade(base,xx,zz,(kind==='lake'||kind==='swamp'?.7:.32)*s*(.65+rnd(i,j+3)),a+j*2.4);
    if(kind==='garden'||kind==='forest'&&j%3===0)add('bud',accent,xx,.23*s,zz,.12*s,.10*s,.12*s,a);
   }
   if(kind==='beach')add('shell',accent,x-side*.55,.08,z+.3,.23*s,.13*s,.21*s,a);
   if(kind==='swamp')rock(base,x+side*.4,z+.55,.65*s,.18*s,.7*s);
   if(kind==='lake')add('shell',accent,x-side*.42,.065,z+.55,.26,.09,.3,a);
  }else if(['cave','crystal','volcano','snow','desert'].includes(kind)){
   rock(base,x,z,.9*s,.58*s,.7*s);rock(secondary,x+side*.36,z+.43,.5*s,.32*s,.65*s);
   if(kind==='cave'||kind==='crystal'||kind==='snow')for(let j=0;j<3;j++)crystal(j===0?accent:secondary,x+side*j*.24,z+j*.24,(.35+j*.25)*s,kind==='crystal');
   if(kind==='volcano'){add('box',accent,x-side*.2,.04,z,.10,.045,.8*s,a,0,true);add('rock',base,x+side*.4,.26,z+.2,.72,.54,.67,a)}
   if(kind==='desert')for(let j=0;j<3;j++)add('rock',j%2?base:secondary,x+side*.26,.16+j*.16,z,.63*s,.20,.51*s,a);
  }else{
   panel(base,x,.12,z,1.05,.23,1.15);
   if(['ruins','castle','eclipse'].includes(kind)){
    for(let j=0;j<3;j++)panel(j%2?secondary:base,x,.25+j*.26,z,.62,.24,.63);
    panel(secondary,x,1.02,z,.83,.17,.84);crystal(accent,x,z+.42,.35,kind!=='ruins');
   }else if(kind==='dojo'){
    panel(secondary,x,.35,z,.4,.32,.4);panel(base,x,.63,z,.36,.25,.36);panel(accent,x,.78,z,.31,.16,.31,true);
   }else if(kind==='sky'||kind==='astral'){
    panel(secondary,x,.48,z,.25,.8,.25);add('ring',accent,x,.95,z,.46,.46,.46,a,0,kind==='astral');
    if(kind==='astral')crystal(accent,x,z,.68,true);
   }else{
    panel(secondary,x,.47,z,.62,.68,.78);panel(base,x,.87,z,.72,.16,.85);
    for(let j=0;j<3;j++)panel(accent,x-side*.32,.27+j*.19,z,.045,.055,.51,true);
    if(kind==='power')crystal(accent,x,z,.65,true);
   }
  }
 }
 return {id,kind,items};
}
function rock6085(low){
 const geo=new T.IcosahedronGeometry(1,low?0:2),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.13*Math.sin(x*11+y*7)*Math.cos(z*9-y*4)+.065*Math.cos(x*17+z*13);p.setXYZ(i,x*k,y*k,z*k);}
 geo.computeVertexNormals();return geo;
}
function blade6085(low){
 const pos=[],idx=[],steps=low?3:6;
 for(let i=0;i<=steps;i++){const t=i/steps,w=.48*Math.sin(Math.PI*(.16+.84*t)),z=.8*t*t,y=t-.5;pos.push(-w,y,z,0,y,z-.12*Math.sin(Math.PI*t),w,y,z);}
 for(let i=0;i<steps;i++)for(let j=0;j<2;j++){const a=i*3+j,b=a+3;idx.push(a,b,a+1,a+1,b,b+1);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();return geo;
}
export function createScenery6085(scene,index,low=false){
 const plan=sceneryPlan(index,low),root=new T.Group();root.name='scenery-6085-'+plan.kind;scene.add(root);
 const geometries={rock:rock6085(low),blade:blade6085(low),bud:new T.IcosahedronGeometry(1,0),shell:new T.SphereGeometry(1,8,5),box:new T.BoxGeometry(1,1,1),crystal:new T.OctahedronGeometry(.8,0),ring:new T.TorusGeometry(.8,.09,6,16)};
 const groups=new Map(),d=new T.Object3D(),hidden=new T.Matrix4().makeScale(0,0,0);
 for(const p of plan.items){const key=p.shape+':'+p.color+':'+p.glow;if(!groups.has(key))groups.set(key,{geo:geometries[p.shape],color:p.color,glow:p.glow,shape:p.shape,items:[],motion:[],bounds:[],hidden:new Set()});const b=groups.get(key);
  d.position.set(p.x,p.y,p.z);d.rotation.set(0,p.ry,p.tilt);d.scale.set(p.sx,p.sy,p.sz);d.updateMatrix();b.items.push(d.matrix.clone());b.motion.push(p);
 }
 for(const b of groups.values()){b.geo.computeBoundingSphere();const material=new T.MeshStandardMaterial({color:b.color,roughness:b.glow?.42:.86,metalness:b.glow?.15:.04,emissive:b.glow?b.color:0,emissiveIntensity:b.glow?.42:0,side:b.shape==='blade'?T.DoubleSide:T.FrontSide});
  b.mesh=new T.InstancedMesh(b.geo,material,b.items.length);b.mesh.name='scenery-detail';b.mesh.receiveShadow=true;b.mesh.castShadow=false;
  b.items.forEach((m,i)=>{b.mesh.setMatrixAt(i,m);const s=b.geo.boundingSphere.clone().applyMatrix4(m);b.bounds.push({center:s.center.toArray(),radius:s.radius})});b.mesh.computeBoundingSphere();b.mesh.instanceMatrix.needsUpdate=true;root.add(b.mesh);if(b.shape==='blade'||b.shape==='bud'){b.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);b.mesh.frustumCulled=false;}
 }
 let life={time:0,clock:0,initialized:false};
 function step({dt=0,quiet=false,cut=false,adaptive=false,customPhoto=false,impact=null}={}){
  const previous=life;life=arenaLifeStep62(life,dt,{quiet,cut,adaptive,customPhoto});
  if(!life.refresh&&!(life.disabled&&!previous.disabled))return;
  for(const b of groups.values()){
   if(b.glow){const q=arenaLife62(plan.kind,life.time);b.mesh.material.emissiveIntensity=life.disabled?.42:q.glow;}
   if(b.shape!=='blade'&&b.shape!=='bud')continue;
   for(let i=0;i<b.motion.length;i++){
    const p=b.motion[i],q=arenaLife62(plan.kind,life.time,p.x,p.z,impact),sway=life.disabled?0:q.sway*(b.shape==='bud'?.45:1);
    d.position.set(p.x,p.y,p.z);d.rotation.set(sway*.45,p.ry,p.tilt+sway);d.scale.set(p.sx,p.sy,p.sz);d.updateMatrix();b.items[i].copy(d.matrix);
    if(!b.hidden.has(i))b.mesh.setMatrixAt(i,b.items[i]);
   }b.mesh.instanceMatrix.needsUpdate=true;
  }
 }
 function setQuality(adaptive=false){for(const b of groups.values())b.mesh.count=adaptive&&!low?Math.max(1,Math.ceil(b.items.length*.65)):b.items.length;}
 function clearSight(camera,subjects,customPhoto=false){
  root.visible=!customPhoto;if(!root.visible)return;
  for(const b of groups.values()){let dirty=false;for(let i=0;i<b.bounds.length;i++){const v=b.bounds[i],hide=subjects.some(p=>blocksSight395(camera,p,v.center,v.radius+(b.shape==='blade'||b.shape==='bud'?.20:.05)));if(hide===b.hidden.has(i))continue;b.mesh.setMatrixAt(i,hide?hidden:b.items[i]);if(hide)b.hidden.add(i);else b.hidden.delete(i);dirty=true;}if(dirty)b.mesh.instanceMatrix.needsUpdate=true;}
 }
 return {root,clearSight,setQuality,step,stats:{kind:plan.kind,instances:plan.items.length,batches:groups.size}};
}
