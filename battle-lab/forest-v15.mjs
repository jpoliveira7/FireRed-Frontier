import * as T from 'three';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function forestLayout(low=false){
 let seed=739;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296),range=(a,b)=>a+(b-a)*rnd();
 const trees=[],plants=[],stones=[],leaves=[];
 for(let i=0;i<(low?35:53);i++){const side=i%2?1:-1;trees.push({x:side*range(5.5,13),z:range(-21,13),h:range(4.5,8.5),r:range(.22,.49),lean:range(-.65,.65),seed:rnd()});}
 for(let i=0;i<18;i++)trees.push({x:-16+i*1.9,z:range(-27,-22),h:range(5,9),r:range(.18,.35),lean:range(-.5,.5),seed:rnd()});
 for(let i=0;i<(low?110:260);i++){const x=(i%2?1:-1)*range(3.9,11.8),z=range(-19,13);plants.push({x,z,s:range(.25,.95),a:range(0,6.283),kind:i%7===0?1:0,c:rnd()});}
 for(let i=0;i<55;i++){const x=(i%2?1:-1)*range(3.9,12),z=range(-18,13);stones.push({x,z,s:range(.14,.66),a:range(0,6.283),c:rnd()});}
 for(let i=0;i<(low?700:1800);i++){const x=range(-8,8),z=range(-17,13);if(Math.abs(x)<3.7&&rnd()<.86)continue;leaves.push({x,z,s:range(.045,.15),a:range(0,6.283),c:rnd()});}
 return {trees,plants,stones,leaves};
}
export function createForest(scene,renderer,low=false){
 const layout=forestLayout(low),clock={value:0},dummy=new T.Object3D(),col=new T.Color(),up=new T.Vector3(0,1,0);let seed=413;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296),range=(a,b)=>a+(b-a)*rnd();
 const makeTexture=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d'),im=ctx.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,v=fn(x/w,y/h,x,y);im.data[i]=v[0];im.data[i+1]=v[1];im.data[i+2]=v[2];im.data[i+3]=255;}ctx.putImageData(im,0,0);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return tex;};
 const groundMap=makeTexture(low?512:1024,low?512:1024,(u,v,x,y)=>{const X=(u-.5)*40,Z=(v-.5)*48,n=rnd(),broad=Math.sin(X*.51+Math.sin(Z*.67))*Math.cos(Z*.43),fine=Math.sin(X*9.3+Math.sin(Z*7))*Math.sin(Z*13.4),edge=Math.abs(X-.52*Math.sin(Z*.32))-(2.6+.30*Math.sin(Z*.7)+.18*Math.sin(Z*2.7)),d=clamp(.5-edge*1.8+fine*.15,0,1),shade=.93+.13*broad+.08*fine+.10*(n-.5),pebble=n>.982?22:0;return [((69+28*d+39*d*d)*shade)+pebble,((109+2*d)*shade)+pebble,((48+21*d)*shade)+pebble];});
 const detail=makeTexture(128,128,(u,v)=>{const n=110+rnd()*65+Math.sin(u*52+Math.sin(v*28))*16;return[n,n,n];});detail.colorSpace=T.NoColorSpace;detail.wrapS=detail.wrapT=T.RepeatWrapping;detail.repeat.set(28,32);
 const ground=new T.Mesh(new T.PlaneGeometry(40,48),new T.MeshStandardMaterial({map:groundMap,bumpMap:low?null:detail,bumpScale:.045,roughness:.98}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
 const bark=makeTexture(128,256,(u,v)=>{const ridges=Math.sin(u*83+Math.sin(v*13)*.85)+.55*Math.sin(u*177+v*4),n=rnd()*12,base=105+20*ridges+n;return[base,base*.74,base*.49];});bark.wrapS=bark.wrapT=T.RepeatWrapping;bark.repeat.set(1,3);
 const barkMat=new T.MeshStandardMaterial({map:bark,roughness:1,color:0xa99b86});
 const leafMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.85,side:T.DoubleSide});
 function wind(mat,amount){mat.onBeforeCompile=shader=>{shader.uniforms.forestTime=clock;shader.vertexShader='uniform float forestTime;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float wave = sin(forestTime*1.7 + position.x*2.1 + position.z*1.2); transformed.x += wave*'+amount.toFixed(3)+'*max(0.0,position.y);');};mat.customProgramCacheKey=()=> 'forestWind'+amount;}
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
 const crownGeo=new T.IcosahedronGeometry(1,low?1:2),p=crownGeo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.13*Math.sin(x*11+y*7)*Math.sin(z*12+x*3);p.setXYZ(i,x*k,y*k,z*k);}crownGeo.computeVertexNormals();batch(crownGeo,leafMat,canopy,true);
 // Leaf silhouettes are actual curved polygons rather than cones/spheres.
 const leafGeo=new T.BufferGeometry();leafGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.18,.36,.08,-.13,.72,.15,0,1,.20,.13,.72,.15,.18,.36,.08,0,.49,.20],3));leafGeo.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);leafGeo.computeVertexNormals();
 const foliage=[],flowers=[];for(const p of layout.plants){for(let j=0;j<(low?5:8);j++){const a=p.a+j*2.399;foliage.push({x:p.x,y:.012,z:p.z,a,rx:range(.52,1.03),rz:range(-.15,.15),sx:p.s*.75,sy:p.s*range(.7,1.05),sz:p.s,color:greens[1+Math.floor(rnd()*4)]});}if(p.kind)for(let k=0;k<3;k++)flowers.push({x:p.x+range(-.20,.20),y:.21+p.s*.31,z:p.z+range(-.20,.20),s:.065+p.s*.035,color:p.c>.5?0xffd66a:0xe9bbcf});}
 batch(leafGeo,leafMat,foliage);batch(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.8}),flowers);
 const stoneGeo=new T.IcosahedronGeometry(1,1);batch(stoneGeo,new T.MeshStandardMaterial({roughness:1}),layout.stones.map(v=>({...v,y:v.s*.18,sx:v.s,sy:v.s*.48,sz:v.s*.72,color:v.c>.5?0x727d6e:0x9b9580})),true);
 batch(leafGeo,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:1}),layout.leaves.map(v=>({...v,y:.012,rx:-Math.PI/2,color:v.c>.5?0x9b8749:0x597c38})));
 const grass=[];for(let i=0;i<(low?1000:2800);i++){const x=(i%2?1:-1)*range(3.85,13),z=range(-19,13),s=range(.12,.34);grass.push({x,z,y:.01,a:range(0,6.28),rx:range(.05,.4),sx:s*.38,sy:s,sz:s,color:greens[1+Math.floor(rnd()*4)]});}batch(leafGeo,leafMat,grass);
 // Layered haze and sun shafts: subtle, static transparent geometry.
 if(!low){const rayMat=new T.MeshBasicMaterial({color:0xffe6a3,transparent:true,opacity:.028,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});for(let i=0;i<5;i++){const ray=new T.Mesh(new T.CylinderGeometry(.15,.83,9,10,1,true),rayMat);ray.position.set(-5+i*2.4,4.7,-9-i*1.1);ray.rotation.z=-.42;scene.add(ray);}}
 const dustGeo=new T.BufferGeometry(),dust=new Float32Array((low?24:60)*3),baseDust=[];for(let i=0;i<dust.length/3;i++)baseDust.push([range(-8,8),range(.4,5.5),range(-17,8),range(0,6.28)]);dustGeo.setAttribute('position',new T.BufferAttribute(dust,3).setUsage(T.DynamicDrawUsage));const dustObj=new T.Points(dustGeo,new T.PointsMaterial({color:0xffe8a9,size:.045,transparent:true,opacity:.65,depthWrite:false}));dustObj.frustumCulled=false;scene.add(dustObj);
 function update(dt){clock.value+=dt;const t=clock.value;for(let i=0;i<baseDust.length;i++){const [x,y,z,a]=baseDust[i];dust[i*3]=x+Math.sin(t*.37+a)*.5;dust[i*3+1]=y+Math.cos(t*.53+a)*.22;dust[i*3+2]=z+Math.sin(t*.23+a)*.6;}dustGeo.attributes.position.needsUpdate=true;}update(0);
 return {update,stats:{trees:layout.trees.length,canopy:canopy.length,foliage:foliage.length,grass:grass.length,rocks:layout.stones.length}};
}
