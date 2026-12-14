import * as T from 'three';
import {blocksSight395} from './view-v395.mjs?v=395000';
import {groundPixel,barkPixel,forestAccents} from './forest-materials-v32.mjs';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function forestLayout(low=false){
 let seed=739;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296),range=(a,b)=>a+(b-a)*rnd();
 const trees=[],plants=[],stones=[],leaves=[];
 for(let i=0;i<(low?35:53);i++){const side=i%2?1:-1;trees.push({x:side*range(5.5,13),z:range(-21,13),h:range(4.5,8.5),r:range(.22,.49),lean:range(-.65,.65),seed:rnd()});}
 for(let i=0;i<14;i++){const side=i%2?1:-1;trees.push({x:side*range(8.5,17),z:range(-27,-22),h:range(5,9),r:range(.18,.35),lean:range(-.5,.5),seed:rnd()});}
 for(let i=0;i<(low?110:260);i++){const x=(i%2?1:-1)*range(3.9,11.8),z=range(-19,13);plants.push({x,z,s:range(.25,.95),a:range(0,6.283),kind:i%7===0?1:0,c:rnd()});}
 for(let i=0;i<55;i++){const x=(i%2?1:-1)*range(3.9,12),z=range(-18,13);stones.push({x,z,s:range(.14,.66),a:range(0,6.283),c:rnd()});}
 for(let i=0;i<(low?700:1800);i++){const x=range(-8,8),z=range(-17,13);if(Math.abs(x)<3.7&&rnd()<.86)continue;leaves.push({x,z,s:range(.045,.15),a:range(0,6.283),c:rnd()});}
 return {trees,plants,stones,leaves};
}
export function createForest(scene,renderer,low=false){
 const layout=forestLayout(low),clock={value:0},dummy=new T.Object3D(),col=new T.Color(),up=new T.Vector3(0,1,0);let seed=413;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296),range=(a,b)=>a+(b-a)*rnd();
 const makeTexture=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d'),im=ctx.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,v=fn(x/w,y/h,x,y);im.data[i]=v[0];im.data[i+1]=v[1];im.data[i+2]=v[2];im.data[i+3]=255;}ctx.putImageData(im,0,0);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return tex;};
 const groundMap=makeTexture(low?768:1536,low?768:1536,groundPixel);
 // Bake sun patches only once. Keep the centre clear for contact shadows.
 const canvas=groundMap.image,ctx=canvas.getContext('2d'),n=canvas.width;
 let lightSeed=723;
 const lightRand=()=>((lightSeed=Math.imul(1664525,lightSeed)+1013904223>>>0)/4294967296);
 ctx.save();ctx.scale(n,n);
 for(let i=0;i<115;i++){
  const x=.5+(i%2?1:-1)*(.055+.25*lightRand()),z=.13+.68*lightRand();
  const w=.009+lightRand()*.035;
  ctx.save();ctx.translate(x,z);ctx.rotate(-.53);ctx.scale(w*1.65,w*.74);
  const g=ctx.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,i%3?'rgba(26,52,47,.23)':'rgba(255,230,161,.28)');
  g.addColorStop(1,i%3?'rgba(26,52,47,0)':'rgba(255,230,161,0)');
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
 }
 ctx.restore();groundMap.needsUpdate=true;
 const quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const detail=makeTexture(128,128,(u,v)=>{const n=110+rnd()*65+Math.sin(u*52+Math.sin(v*28))*16;return[n,n,n];});detail.colorSpace=T.NoColorSpace;detail.wrapS=detail.wrapT=T.RepeatWrapping;detail.repeat.set(28,32);
 const ground=new T.Mesh(new T.PlaneGeometry(40,48),new T.MeshStandardMaterial({map:groundMap,bumpMap:low?null:detail,bumpScale:.065,roughness:.98}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
 const bark=makeTexture(256,512,barkPixel);bark.wrapS=bark.wrapT=T.RepeatWrapping;bark.repeat.set(1,2);
 const barkMat=new T.MeshStandardMaterial({map:bark,bumpMap:low?null:bark,bumpScale:.055,roughness:1,color:0xc2b5a3});
 const leafMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.88,side:T.DoubleSide});
 const crownMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.94});
 crownMat.onBeforeCompile=shader=>{shader.vertexShader='varying vec3 crownLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n crownLocal=position;');shader.fragmentShader='varying vec3 crownLocal;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n float n=sin(crownLocal.x*36.0+sin(crownLocal.z*26.0))*sin(crownLocal.y*44.0+crownLocal.z*30.0); float n2=sin(crownLocal.x*85.0+crownLocal.y*53.0)*sin(crownLocal.z*67.0); diffuseColor.rgb*=0.86+0.12*n+0.06*n2;');};crownMat.customProgramCacheKey=()=> 'crown32';
 const pressure={value:new T.Vector4(0,0,0,0)};
 function shock(hit){
  if(!hit){pressure.value.w=0;return}
  pressure.value.set(hit.x,hit.z,hit.t*8.6,(hit.kind==='super'?1:.48)*(1-hit.t/.85));
 }
 function wind(mat,amount){mat.onBeforeCompile=shader=>{shader.uniforms.forestTime=clock;shader.uniforms.shock6084=pressure;shader.vertexShader='uniform vec4 shock6084; uniform float forestTime;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float breeze = dot(instanceMatrix[3].xz, vec2(0.52,0.31)); float wave = 0.72*sin(forestTime*1.7 + breeze) + 0.28*sin(forestTime*2.9 + breeze*1.6 + position.y); transformed.x += wave*'+amount.toFixed(3)+'*max(0.0,position.y);').replace('#include <project_vertex>',`#include <project_vertex>
  if(shock6084.w>0.0){
   vec2 radial=instanceMatrix[3].xz-shock6084.xy;
   float d=length(radial);
   float gust=(1.0-smoothstep(0.0,1.22,abs(d-shock6084.z)))*shock6084.w*clamp(position.y,0.,1.);
   mvPosition+=modelViewMatrix*vec4(radial.x/max(.1,d)*.33,-.085,radial.y/max(.1,d)*.33,0.)*gust;
   gl_Position=projectionMatrix*mvPosition;
  }`);};mat.customProgramCacheKey=()=> 'forestWind'+amount;}
 wind(leafMat,.07);
 function batch(geometry,material,list,shadow=false){if(!list.length)return null;const inst=new T.InstancedMesh(geometry,material,list.length);list.forEach((v,i)=>{dummy.position.set(v.x,v.y||0,v.z);dummy.rotation.set(v.rx||0,v.a||0,v.rz||0);dummy.scale.set(v.sx||v.s||1,v.sy||v.s||1,v.sz||v.s||1);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);if(v.color!==undefined)inst.setColorAt(i,col.setHex(v.color));});inst.instanceMatrix.needsUpdate=true;if(inst.instanceColor)inst.instanceColor.needsUpdate=true;inst.castShadow=shadow&&!low;inst.receiveShadow=true;inst.computeBoundingSphere();scene.add(inst);return inst;}
 const canopy=[],branches=[],trunks=[],greens=[0x27562e,0x346b36,0x477f3e,0x568b42,0x6a9c49],wood=0x9b8164;
 const barkGeo=new T.CylinderGeometry(.56,1,1,low?8:12,3);
 function segment(a,b,r){const v=new T.Vector3().subVectors(b,a),p=a.clone().add(b).multiplyScalar(.5);dummy.position.copy(p);dummy.quaternion.setFromUnitVectors(up,v.clone().normalize());dummy.scale.set(r,v.length(),r);dummy.updateMatrix();branches.push(dummy.matrix.clone());}
 for(const tr of layout.trees){const {x,z,h,r,lean}=tr,base=new T.Vector3(x,0,z),middle=new T.Vector3(x+lean*.35,h*.51,z+.12),top=new T.Vector3(x+lean,h*.9,z-.15);segment(base,middle,r);segment(middle,top,r*.73);
 for(let j=0;j<3;j++){const a=j*2.094+tr.seed*6.28,tip=new T.Vector3(x+lean+Math.cos(a)*h*.19,h*(.78+j*.035),z+Math.sin(a)*h*.19);segment(middle,tip,r*.40);for(let k=0;k<(low?3:6);k++){const s=range(.66,1.22)*h*.19;canopy.push({x:tip.x+range(-.75,.75),y:tip.y+range(-.15,.85),z:tip.z+range(-.75,.75),sx:s,sy:s*range(.48,.83),sz:s*range(.75,1.2),a:range(0,6.28),color:greens[Math.floor(rnd()*greens.length)]});}}
 for(let j=0;j<3;j++){const a=tr.seed*6.28+j*2.094;segment(new T.Vector3(x,.3,z),new T.Vector3(x+Math.cos(a)*r*3,.02,z+Math.sin(a)*r*3),r*.5);}
 }
 const woodMesh=new T.InstancedMesh(barkGeo,barkMat,branches.length);branches.forEach((m,i)=>woodMesh.setMatrixAt(i,m));woodMesh.instanceMatrix.needsUpdate=true;woodMesh.castShadow=!low;woodMesh.receiveShadow=true;woodMesh.computeBoundingSphere();scene.add(woodMesh);
 const crownGeo=new T.IcosahedronGeometry(1,low?1:2),p=crownGeo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.13*Math.sin(x*11+y*7)*Math.sin(z*12+x*3);p.setXYZ(i,x*k,y*k,z*k);}crownGeo.computeVertexNormals();const crownMesh=batch(crownGeo,crownMat,canopy,true);
 // Leaf silhouettes are actual curved polygons rather than cones/spheres.
 const leafGeo=new T.BufferGeometry();leafGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.18,.36,.08,-.13,.72,.15,0,1,.20,.13,.72,.15,.18,.36,.08,0,.49,.20],3));leafGeo.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);leafGeo.computeVertexNormals();
 const foliage=[],flowers=[];for(const p of layout.plants){for(let j=0;j<(low?5:8);j++){const a=p.a+j*2.399;foliage.push({x:p.x,y:.012,z:p.z,a,rx:range(.52,1.03),rz:range(-.15,.15),sx:p.s*.75,sy:p.s*range(.7,1.05),sz:p.s,color:greens[1+Math.floor(rnd()*4)]});}if(p.kind)for(let k=0;k<3;k++)flowers.push({x:p.x+range(-.20,.20),y:.21+p.s*.31,z:p.z+range(-.20,.20),s:.065+p.s*.035,color:p.c>.5?0xffd66a:0xe9bbcf});}
 const foliageMesh=batch(leafGeo,leafMat,foliage);batch(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.8}),flowers);
 const stoneGeo=new T.IcosahedronGeometry(1,1);batch(stoneGeo,new T.MeshStandardMaterial({roughness:1}),layout.stones.map(v=>({...v,y:v.s*.18,sx:v.s,sy:v.s*.48,sz:v.s*.72,color:v.c>.5?0x727d6e:0x9b9580})),true);
 batch(leafGeo,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:1}),layout.leaves.map(v=>({...v,y:.012,rx:-Math.PI/2,color:v.c>.5?0x9b8749:0x597c38})));
 const accents=forestAccents(low),grass=[];for(let i=0;i<(low?1000:2800);i++){const x=(i%2?1:-1)*range(3.85,13),z=range(-19,13),s=range(.12,.34);grass.push({x,z,y:.01,a:range(0,6.28),rx:range(.05,.4),sx:s*.38,sy:s,sz:s,color:greens[1+Math.floor(rnd()*4)]});}batch(leafGeo,leafMat,grass);
 // Small-scale botanical details and deadwood outside the playable lane.
 const logGeo=new T.CylinderGeometry(1,1,1,10),logMat=new T.MeshStandardMaterial({map:bark,roughness:1,color:0xb6a389});
 const logList=accents.logs.map(l=>({x:l.x,y:l.radius*.66,z:l.z,a:l.angle,rx:Math.PI/2,sx:l.radius,sy:l.length,sz:l.radius,color:0x9a8b71}));batch(logGeo,logMat,logList,true);
 const ends=[];for(const l of accents.logs){for(const sign of [-1,1])ends.push({x:l.x+Math.sin(l.angle)*l.length*.505*sign,y:l.radius*.66,z:l.z+Math.cos(l.angle)*l.length*.505*sign,rx:Math.PI/2,a:l.angle,sx:l.radius*.94,sy:.012,sz:l.radius*.94,color:0xc7a578});}batch(new T.CylinderGeometry(1,1,1,12),new T.MeshStandardMaterial({roughness:1}),ends);
 const fernGeo=new T.BufferGeometry(),fpos=[],fidx=[];for(let j=0;j<7;j++){const v=.13+j*.12,w=.18*Math.sin(v*Math.PI),base=fpos.length/3;for(const sign of [-1,1]){const k=fpos.length/3;fpos.push(0,v,v*v*.20,sign*w,v+.095,v*v*.20+.018,sign*w*.18,v+.15,(v+.15)**2*.20);fidx.push(k,k+1,k+2);}}fernGeo.setAttribute('position',new T.Float32BufferAttribute(fpos,3));fernGeo.setIndex(fidx);fernGeo.computeVertexNormals();const fronds=[];for(const f of accents.ferns)for(let i=0;i<6;i++)fronds.push({x:f.x,y:.014,z:f.z,a:f.angle+i*1.047,rx:.62+i%2*.20,s:f.size,color:[0x457a39,0x6a9942,0x427b4c][f.color]});const fernMesh=batch(fernGeo,leafMat,fronds);
 const stemMat=new T.MeshStandardMaterial({color:0x648f46,roughness:1});batch(new T.CylinderGeometry(.009,.013,1,4),stemMat,accents.flowers.map(f=>({x:f.x,y:f.height*.5,z:f.z,sx:1,sy:f.height,sz:1})));const blossoms=[];for(const f of accents.flowers)for(let i=0;i<5;i++){const a=i*1.2566;blossoms.push({x:f.x+Math.cos(a)*f.size*.6,y:f.height,z:f.z+Math.sin(a)*f.size*.6,sx:f.size,sy:f.size*.42,sz:f.size,color:[0xf6e3ae,0xecc5ce,0xe0d4f7][f.color]});}batch(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:.75}),blossoms);
 batch(stoneGeo,new T.MeshStandardMaterial({roughness:1}),accents.pebbles.map(p=>({x:p.x,y:p.size*.12,z:p.z,a:p.angle,sx:p.size,sy:p.size*.40,sz:p.size*.75,color:p.color>.5?0x9d987f:0x6b7064})));
 // Layered haze and sun shafts: subtle, static transparent geometry.
 if(!low){const rayMat=new T.MeshBasicMaterial({color:0xffe6a3,transparent:true,opacity:.028,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});for(let i=0;i<5;i++){const ray=new T.Mesh(new T.CylinderGeometry(.15,.83,9,10,1,true),rayMat);ray.position.set(-5+i*2.4,4.7,-9-i*1.1);ray.rotation.z=-.42;scene.add(ray);}}
 const dustGeo=new T.BufferGeometry(),dust=new Float32Array((low?24:60)*3),baseDust=[];for(let i=0;i<dust.length/3;i++)baseDust.push([range(-8,8),range(.4,5.5),range(-17,8),range(0,6.28)]);dustGeo.setAttribute('position',new T.BufferAttribute(dust,3).setUsage(T.DynamicDrawUsage));const dustObj=new T.Points(dustGeo,new T.PointsMaterial({color:0xffe8a9,size:.045,transparent:true,opacity:.65,depthWrite:false}));dustObj.frustumCulled=false;scene.add(dustObj);
 const botanical=[foliageMesh,fernMesh].filter(Boolean).map(mesh=>({mesh,matrices:Array.from({length:mesh.count},(_,i)=>{const m=new T.Matrix4();mesh.getMatrixAt(i,m);return m;})}));const obstacleBatches=[...botanical,{mesh:woodMesh,matrices:branches},{mesh:crownMesh,matrices:canopy.map(v=>{dummy.position.set(v.x,v.y,v.z);dummy.rotation.set(0,v.a,0);dummy.scale.set(v.sx,v.sy,v.sz);dummy.updateMatrix();return dummy.matrix.clone();})}].map(b=>({...b,hidden:new Set(),bounds:b.matrices.map(m=>{const p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();m.decompose(p,q,s);return {center:p.toArray(),radius:Math.max(s.x,s.y,s.z)};})}));const hiddenMatrix=new T.Matrix4().makeScale(0,0,0);function clearSight(camera,subjects){for(const b of obstacleBatches){let dirty=false;for(let i=0;i<b.matrices.length;i++){const v=b.bounds[i],hide=subjects.some(p=>blocksSight395(camera,p,v.center,v.radius+(b.hidden.has(i)?.30:.20)));if(hide===b.hidden.has(i))continue;b.mesh.setMatrixAt(i,hide?hiddenMatrix:b.matrices[i]);if(hide)b.hidden.add(i);else b.hidden.delete(i);dirty=true;}if(dirty)b.mesh.instanceMatrix.needsUpdate=true;}}
 function update(dt){if(quiet?.matches&&dt>0)return;clock.value+=dt;const t=clock.value;for(let i=0;i<baseDust.length;i++){const [x,y,z,a]=baseDust[i];dust[i*3]=x+Math.sin(t*.37+a)*.5;dust[i*3+1]=y+Math.cos(t*.53+a)*.22;dust[i*3+2]=z+Math.sin(t*.23+a)*.6;}dustGeo.attributes.position.needsUpdate=true;}update(0);
 return {update,shock,clearSight,ground,groundMap,stats:{trees:layout.trees.length,canopy:canopy.length,foliage:foliage.length,grass:grass.length,rocks:layout.stones.length,logs:accents.logs.length,ferns:accents.ferns.length,flowers:accents.flowers.length,pebbles:accents.pebbles.length,textureSize:low?768:1536}};
}
