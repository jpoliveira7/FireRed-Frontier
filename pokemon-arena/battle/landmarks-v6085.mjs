import * as T from 'three';
import {blocksSight395} from './view-v395.mjs';
const names=['forest','cave','volcano','lake','beach','ruins','city','snow','swamp','dojo','lab','desert','castle','sky','power','garden','crystal','eclipse','astral'];
const palettes=[
[0x514b38,0x537846,0x91ab71],[0x39374d,0x626579,0x9a9fc8],[0x322c30,0x635044,0xff7339],
[0x6a7862,0x456f78,0x9bdcdb],[0x746e54,0xd7c596,0xffe6bc],[0x605e54,0xa99d7e,0x8c9c69],
[0x202c44,0x415c77,0x63dff5],[0x677e91,0xdce9ec,0x91d5f3],[0x3e4e41,0x657659,0xabc190],
[0x603e30,0xa8794c,0xecc17a],[0x405465,0xa4b9c3,0x72e6e2],[0x8d6650,0xc3a17a,0xe6bb83],
[0x413b50,0x74657c,0xb79de5],[0x687d96,0xc0ced9,0xf6d9a1],[0x39464d,0x81949a,0xffbf57],
[0x50684b,0x849b62,0xf2b6c7],[0x394d69,0x768cae,0x74e9ff],[0x53404a,0x9d8170,0xf1ad68],[0x424967,0x8195b7,0xb9a7ff]];
export function landmarkPlan6085(index,low=false){
 const id=Number.isInteger(index)&&index>=0&&index<names.length?index:0,kind=names[id],items=[];
 const [dark,mid,accent]=palettes[id];
 for(const sign of [-1,1])for(let n=0;n<2;n++){
  const z=sign*(n===0?13:-13),x=sign*(n===0?11.8:16.5),scale=n===0?1:1.15;
  const add=(shape,c,dx,y,dz,w,h,d,ry=0,rz=0,glow=false)=>items.push({shape,c,x:x+sign*dx*scale,y:y*scale,z:z+dz*scale,w:w*scale,h:h*scale,d:d*scale,ry:sign*ry,rz:sign*rz,glow,group:sign+':'+n,far:n===1});
  const box=(c,dx,y,dz,w,h,d)=>add('box',c,dx,y,dz,w,h,d);
  const post=(c,dx,y,dz,w,h,d)=>add('column',c,dx,y,dz,w,h,d);
  const peak=(c,dx,y,dz,w,h,d,rz=0)=>add('spire',c,dx,y,dz,w,h,d,.4,rz);
  const stone=(c,dx,y,dz,w,h,d)=>add('stone',c,dx,y,dz,w,h,d,.6);
  const ring=(c,dx,y,dz,w,h,d,ry=0,rz=0,glow=false)=>add('ring',c,dx,y,dz,w,h,d,ry,rz,glow);
  const light=(dx,y,dz,w,h,d)=>add('orb',accent,dx,y,dz,w,h,d,0,0,true);
  switch(kind){
   case 'forest':
    post(dark,0,2.4,0,.7,4.8,.85);post(dark,.8,3.8,.2,.3,2.5,.4);
    for(let i=0;i<5;i++)stone(i%2?mid:accent,Math.cos(i*2.4)*1.3,4.5+(i%3)*.65,Math.sin(i*2.4)*1.2,2.2,1.3,1.8);
    stone(mid,.5,.5,1.6,1.1,.7,.9);break;
   case 'cave':
    for(let i=0;i<5;i++)peak(i%2?mid:dark,i*.5,2.1+i*.36,i%2?1:-1,.75,4+i*.52,.8,(i-2)*.10);
    for(let i=0;i<3;i++)peak(accent,-.6+i*.45,.8+i*.24,1.3,.24,1.6+i*.48,.30,-.18);break;
   case 'volcano':
    add('cone',dark,0,2.25,0,3.9,4.5,3.8);add('cone',mid,0,4.05,0,2.1,1.1,2.0);
    ring(accent,0,4.62,0,.9,.9,.9,0,0,true);items[items.length-1].rx=-Math.PI/2;
    for(let i=0;i<4;i++){stone(dark,Math.sin(i)*2,.36,Math.cos(i)*2,1.2,.65,.9);add('box',accent,.5+i*.23,.10,1.5+i*.3,.13,.06,1.1,.4,0,true);}break;
   case 'lake':
    for(let i=0;i<4;i++){post(dark,-.8+i*.6,.8,0,.12,1.6,.12);box(mid,-.8+i*.6,.76,0,.62,.12,1.7);}
    post(mid,.9,2,1,.20,2.6,.20);light(.9,3.4,1,.25,.25,.25);break;
   case 'beach':
    post(mid,0,2.2,0,.65,4.4,.65);post(dark,0,4.45,0,.87,.35,.87);light(0,4.86,0,.52,.48,.52);
    peak(accent,0,5.48,0,.88,.65,.88);stone(dark,1.5,.3,.5,1.2,.6,1.4);break;
   case 'ruins':
    for(const k of [-1,1]){box(dark,k*1.25,.25,0,1.1,.5,1.1);post(mid,k*1.25,1.9,0,.58,3.3,.58);box(mid,k*1.25,3.7,0,.9,.35,.9);}
    for(let i=0;i<7;i++){const a=i*Math.PI/6;add('box',mid,Math.cos(a)*1.25,3.7+Math.sin(a)*1.25,0,.52,.7,.65,0,a-Math.PI/2);}
    stone(accent,0,.4,1.4,.65,.65,.75);break;
   case 'city':
    for(let i=0;i<3;i++){const h=6+i*1.25;box(i%2?mid:dark,i*1.5,h/2,0,1.35,h,2.3);for(let j=0;j<(low?3:6);j++)add('box',accent,i*1.5,h*(j+1)/7,1.17,.92,.08,.04,0,0,true);}break;
   case 'snow':
    stone(dark,0,2.4,0,2.8,4.8,2.2);stone(mid,0,4.3,0,2.1,2.3,1.8);
    for(let i=0;i<3;i++){post(dark,1.5+i*.42,.65,1.3,.1,1.3,.1);for(let j=0;j<3;j++)add('cone',j===2?mid:dark,1.5+i*.42,1.2+j*.45,1.3,.72-j*.14,.8,.72-j*.14);}
    break;
   case 'swamp':
    post(dark,0,1.9,0,.36,3.8,.35);for(let i=0;i<4;i++){add('column',dark,Math.sin(i*1.57)*.9,2.6,Math.cos(i*1.57)*.9,.13,2.8,.13,i,.52);stone(mid,Math.sin(i*1.57)*1.2,3.7,Math.cos(i*1.57)*1.2,1.25,.7,1.2);}
    for(let i=0;i<3;i++)light(-.7+i*.6,.75+i*.15,1.4,.06,.06,.06);break;
   case 'dojo':
    for(const k of [-1,1]){post(dark,k*1.55,1.7,0,.22,3.4,.22);box(mid,k*1.55,.18,0,.65,.35,.65);}
    box(dark,0,3.3,0,3.7,.32,.5);box(mid,0,3.75,0,4.15,.22,.75);box(dark,0,4.08,0,4.4,.20,.8);
    for(const k of [-1,1])light(k*.95,2.62,.25,.21,.35,.21);break;
   case 'lab':
    box(dark,0,.35,0,2.5,.7,2.5);post(mid,0,2.25,0,.95,3.1,.95);post(dark,0,4,0,1.15,.4,1.15);
    for(let j=0;j<4;j++){ring(accent,0,1.1+j*.68,0,1.02,1.02,1.02,0,0,true);items[items.length-1].rx=-Math.PI/2;}
    light(0,2.2,0,.6,.85,.6);break;
   case 'desert':
    for(let i=0;i<5;i++){const h=.45+i*.58;stone(i%2?dark:mid,0,h,0,2.1-i*.27,.7,1.45-i*.17);}
    peak(mid,0,3.45,0,1.1,1.7,1.0);stone(accent,1.8,.24,1.3,.9,.4,.7);break;
   case 'castle':
    box(dark,0,1.8,0,2.9,3.6,2.1);for(const k of [-1,1]){post(mid,k*1.45,2.5,0,.65,5,.65);peak(dark,k*1.45,5.45,0,.8,1.5,.8);light(k*1.45,3.2,.64,.12,.42,.12);}
    for(let i=0;i<5;i++)box(mid,-1.2+i*.6,3.8,0,.36,.55,2.1);break;
   case 'sky':
    post(dark,0,1.6,0,1.5,3.2,1.5);post(mid,0,3.25,0,1.9,.35,1.9);
    ring(accent,0,4.1,0,1.35,1.35,1.35,0,.22);light(0,4.1,0,.33,.33,.33);
    for(let i=0;i<3;i++)stone(mid,Math.sin(i*2.1)*2,.3,Math.cos(i*2.1)*2,1.5,.5,1.2);break;
   case 'power':
    box(dark,0,.35,0,2.6,.7,2.2);for(const k of [-1,1]){post(mid,k*.8,1.8,0,.40,3.2,.40);for(let j=0;j<5;j++)post(dark,k*.8,.9+j*.46,0,.70,.14,.70);light(k*.8,3.6,0,.24,.24,.24);}
    add('box',accent,0,3.8,0,1.6,.08,.08,0,0,true);break;
   case 'garden':
    for(let i=0;i<4;i++){post(dark,Math.sin(i*1.57)*1.4,1.4,Math.cos(i*1.57)*1.4,.15,2.8,.15);stone(i%2?mid:accent,Math.sin(i*1.57)*1.4,2.9,Math.cos(i*1.57)*1.4,1.1,.65,1.1);}
    post(mid,0,.25,0,1.6,.5,1.6);post(dark,0,1.05,0,.24,1.3,.24);post(accent,0,1.65,0,.78,.14,.78);break;
   case 'crystal':
    for(let i=0;i<7;i++){const a=i*2.4,h=2.2+(i%3)*.9;add('gem',i%3?accent:mid,Math.sin(a)*1.35,h*.55,Math.cos(a)*1.35,.55,h,.64,a,.18,i%3!==0);}
    stone(dark,0,.38,0,2.6,.75,2.4);break;
   case 'eclipse':
    post(dark,0,.28,0,2.4,.56,2.4);for(const k of [-1,1]){post(mid,k*1.5,1.85,0,.45,3.2,.45);peak(accent,k*1.5,3.8,0,.43,.85,.43);}
    ring(accent,0,3.25,0,1.25,1.25,1.25,0,0,true);add('orb',dark,0,3.25,0,.86,.86,.86);break;
   case 'astral':
    post(dark,0,1.3,0,1.45,2.6,1.45);post(mid,0,2.65,0,1.75,.28,1.75);light(0,3.95,0,.55,.55,.55);
    ring(accent,0,3.95,0,1.2,1.2,1.2,.2,.6,true);ring(mid,0,3.95,0,1.42,1.42,1.42,1.25,-.6);ring(accent,0,3.95,0,1.65,1.65,1.65,2.1,.15,true);break;
  }
 }
 return {id,kind,items};
}
export function createLandmarks6085(scene,index,low=false){
 const plan=landmarkPlan6085(index,low),root=new T.Group();root.name='landmarks-6085-'+plan.kind;scene.add(root);
 const geo={box:new T.BoxGeometry(1,1,1),column:new T.CylinderGeometry(.8,1,1,low?7:12),cone:new T.ConeGeometry(1,1,low?8:16),spire:new T.ConeGeometry(1,1,5),stone:new T.IcosahedronGeometry(1,low?0:1),ring:new T.TorusGeometry(1,.065,low?5:8,low?16:32),orb:new T.SphereGeometry(1,12,8),gem:new T.OctahedronGeometry(1,0)};
 const mats=new Map(),parts=new Map(),d=new T.Object3D(),hidden=new T.Matrix4().makeScale(0,0,0);
 for(const p of plan.items){const k=p.shape+':'+p.c+':'+p.glow+':'+p.far;if(!parts.has(k))parts.set(k,{geo:geo[p.shape],color:p.c,glow:p.glow,far:p.far,entries:[]});const b=parts.get(k);d.position.set(p.x,p.y,p.z);d.rotation.set(p.rx||0,p.ry,p.rz);d.scale.set(p.w,p.h,p.d);d.updateMatrix();b.entries.push({matrix:d.matrix.clone(),far:p.far});}
 for(const b of parts.values()){const matKey=b.color+':'+b.glow;if(!mats.has(matKey))mats.set(matKey,new T.MeshStandardMaterial({color:b.color,roughness:b.glow?.42:.84,metalness:b.glow?.22:.06,emissive:b.glow?b.color:0,emissiveIntensity:b.glow?.40:0}));const m=new T.InstancedMesh(b.geo,mats.get(matKey),b.entries.length);b.mesh=m;b.geo.computeBoundingSphere();for(let i=0;i<b.entries.length;i++){const e=b.entries[i],sphere=b.geo.boundingSphere.clone().applyMatrix4(e.matrix);e.center=sphere.center.toArray();e.radius=sphere.radius;e.hidden=false;m.setMatrixAt(i,e.matrix);}m.computeBoundingSphere();m.instanceMatrix.needsUpdate=true;m.receiveShadow=true;m.castShadow=false;root.add(m);}
 let adaptive=low,disposed=false;
 function setQuality(q){adaptive=low||!!q;for(const b of parts.values())b.mesh.visible=!(adaptive&&b.far);}
 setQuality(low);
 function clearSight(camera,subjects,customPhoto=false){
  if(disposed)return;root.visible=!customPhoto;if(!root.visible)return;
  for(const b of parts.values()){if(!b.mesh.visible)continue;let changed=false;for(let i=0;i<b.entries.length;i++){const e=b.entries[i],hide=subjects.some(p=>blocksSight395(camera,p,e.center,e.radius+.05));if(e.hidden===hide)continue;e.hidden=hide;b.mesh.setMatrixAt(i,hide?hidden:e.matrix);changed=true;}if(changed)b.mesh.instanceMatrix.needsUpdate=true;}
 }
 function dispose(){if(disposed)return;disposed=true;scene.remove(root);for(const b of parts.values())b.mesh.dispose();for(const g of Object.values(geo))g.dispose();for(const m of mats.values())m.dispose();}
 return {root,clearSight,setQuality,dispose,stats:{kind:plan.kind,instances:plan.items.length,batches:parts.size}};
}
