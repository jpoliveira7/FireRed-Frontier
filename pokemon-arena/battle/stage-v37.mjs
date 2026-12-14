import * as T from 'three';
import {createForest} from './forest-v37.mjs?v=608004';
import {noise} from './forest-materials-v32.mjs';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function stageLayout(){return {ruins:[{x:-6.6,z:-10.4,a:.14},{x:6.4,z:-12,a:-.22}],pool:{x:0,z:-16,w:11,h:6},waterfall:{x:1.9,z:-18.5,w:2.1,h:4.7},mountains:Array.from({length:17},(_,i)=>{const a=i*Math.PI*2/17;return {x:Math.cos(a)*31,z:Math.sin(a)*31,h:8+6*noise(i*2.7,2),w:7+4*noise(i*4.3,1),a};})};}
function texture(canvas,renderer){const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;}
function surface(renderer,low){const c=document.createElement('canvas'),n=low?256:512;c.width=c.height=n;const ctx=c.getContext('2d'),im=ctx.createImageData(n,n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,grain=noise(x*.73,y*.73),stone=noise(u*12,v*12),vein=Math.abs(Math.sin(u*48+v*27+noise(u*8,v*8)*5)),moss=Math.max(0,(noise(u*5+17,v*5+11)-.56)*2.5),base=102+stone*75+grain*21-(vein<.13?28:0),i=(y*n+x)*4;im.data[i]=base*(1-moss*.38);im.data[i+1]=base*(.96+moss*.15);im.data[i+2]=base*(.83-moss*.25);im.data[i+3]=255;}ctx.putImageData(im,0,0);const t=texture(c,renderer);t.wrapS=t.wrapT=T.RepeatWrapping;return t;}
export function createHDStage(scene,renderer,low=false){
 const root=new T.Group();scene.add(root);const forest=createForest(root,renderer,low),layout=stageLayout(),stoneMap=surface(renderer,low);
 const stoneMat=new T.MeshStandardMaterial({map:stoneMap,roughness:.96,bumpMap:low?null:stoneMap,bumpScale:.075,color:0xe6e1d3}),rockMat=new T.MeshStandardMaterial({map:stoneMap,roughness:1,color:0x9caaa0}),mossMat=new T.MeshStandardMaterial({color:0x486739,roughness:1});
 const rockGeo=new T.IcosahedronGeometry(1,low?1:2),p=rockGeo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.92+.15*Math.sin(x*11+y*5)*Math.cos(z*9+y*6);p.setXYZ(i,x*k,y*k,z*k);}rockGeo.computeVertexNormals();
 function mesh(g,m,x,y,z,sx=1,sy=1,sz=1,ry=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.y=ry;o.castShadow=!low;o.receiveShadow=true;root.add(o);return o;}
 const mountainMat=new T.MeshStandardMaterial({color:0x688c89,roughness:1});for(const m of layout.mountains){const o=mesh(rockGeo,mountainMat,m.x,m.h*.2,m.z,m.w,m.h,m.w*.65,m.a);o.castShadow=false;o.userData.far=true;const cap=mesh(rockGeo,mossMat,m.x,m.h*.76,m.z,m.w*.65,m.h*.35,m.w*.45,m.a);cap.castShadow=false;cap.userData.far=true;}
 const block=new T.BoxGeometry(1,1,1);let blockCount=0;function masonry(x,y,z,sx,sy,sz,a){const o=mesh(block,stoneMat,x,y,z,sx,sy,sz,a);blockCount++;return o;}
 for(const [j,r] of layout.ruins.entries()){for(const sign of [-1,1])for(let i=0;i<5;i++){const x=r.x+sign*1.27,y=.34+i*.62;masonry(x,y,r.z,.86,.61,.77,r.a+Math.sin(i*7+j)*.035);if(i===0)masonry(x,.16,r.z,1.22,.32,1.15,r.a);}
 if(j===0)for(let i=0;i<9;i++){const a=i*Math.PI/8,x=r.x+Math.cos(a)*1.27,y=3.10+Math.sin(a)*1.27,o=masonry(x,y,r.z,.57,.70,.81,r.a);o.rotation.z=a-Math.PI/2;}
 else {masonry(r.x,2.1,r.z,.90,3.8,.72,r.a);masonry(r.x,4.1,r.z,.99,.3,.85,r.a);}
 for(let k=0;k<8;k++){const a=k*2.4,x=r.x+Math.cos(a)*(1.2+k*.13),z=r.z+Math.sin(a)*(1.1+k*.11);mesh(rockGeo,rockMat,x,.25,z,.55,.34,.45,a);}
 }
 // Distant stream and waterfall are real geometry outside the fighting bounds.
 const waterUniform={value:0},waterMat=new T.MeshStandardMaterial({color:0x4caeba,roughness:.3,metalness:.18,transparent:true,opacity:.93});
 waterMat.onBeforeCompile=shader=>{shader.uniforms.stageTime=waterUniform;shader.vertexShader='varying vec3 stagePos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n stagePos=position;');shader.fragmentShader='uniform float stageTime; varying vec3 stagePos;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n float wave=sin(stagePos.x*13.0+stagePos.y*16.0-stageTime*3.1)*sin(stagePos.x*25.0-stagePos.y*7.0+stageTime*2.0); diffuseColor.rgb*=0.86+0.18*wave;');};waterMat.customProgramCacheKey=()=> 'water37';
 const pool=layout.pool,water=mesh(new T.PlaneGeometry(pool.w,pool.h,1,1),waterMat,pool.x,.025,pool.z);water.rotation.x=-Math.PI/2;water.castShadow=false;
 for(let i=0;i<12;i++){const x=-9+i*1.6,h=3+noise(i*2.1,13)*3;mesh(rockGeo,rockMat,x,h*.40,-20,1.8,h,2.3,i*.7);mesh(rockGeo,mossMat,x,h*.95,-20,1.5,.45,1.8,i*.7);}
 const w=layout.waterfall,fallMat=new T.MeshBasicMaterial({color:0xb8f1f0,transparent:true,opacity:.74,side:T.DoubleSide,depthWrite:false});const fall=mesh(new T.PlaneGeometry(w.w,w.h),fallMat,w.x,w.h/2,-17.65);fall.castShadow=false;
 fallMat.onBeforeCompile=shader=>{shader.uniforms.stageTime=waterUniform;shader.vertexShader='varying vec2 fallUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n fallUV=uv;');shader.fragmentShader='uniform float stageTime; varying vec2 fallUV;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n float bands=0.58+0.42*sin(fallUV.x*100.0+sin(fallUV.y*23.0+stageTime*5.0))*sin(fallUV.y*55.0+stageTime*9.0); diffuseColor.a*=bands*smoothstep(0.0,0.12,fallUV.x)*(1.0-smoothstep(0.88,1.0,fallUV.x));');};fallMat.customProgramCacheKey=()=> 'fall37';
 // Batch static geometry for mobile GPUs, without losing the distant layer toggle.
 const batches=new Map();for(const o of root.children.slice()){if(!o.isMesh||o.geometry!==rockGeo&&o.geometry!==block)continue;const far=!!o.userData.far,key=o.geometry.uuid+o.material.uuid+String(o.castShadow)+String(far);if(!batches.has(key))batches.set(key,{geo:o.geometry,mat:o.material,shadow:o.castShadow,far,items:[]});o.updateMatrix();batches.get(key).items.push(o);root.remove(o);}
 for(const b of batches.values()){const mesh=new T.InstancedMesh(b.geo,b.mat,b.items.length);b.items.forEach((o,i)=>mesh.setMatrixAt(i,o.matrix));mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=b.shadow;mesh.receiveShadow=true;mesh.userData.far=b.far;mesh.computeBoundingSphere();root.add(mesh);}
 // Optional image is used as a distant scenic panorama plus a mapped ground surface, not a flat replacement of the 3D fight.
 let photo=null,photoFloor=null,photoSky=null,sky=null,serial=0;
 const original=forest.ground.material.map;const originalColor=forest.ground.material.color.clone();
 function clearPhoto(){serial++;if(sky){root.remove(sky);sky.geometry.dispose();sky.material.dispose();sky=null;}photoSky?.dispose();photoFloor?.dispose();photoSky=photoFloor=null;photo=null;forest.ground.material.map=original;forest.ground.material.color.copy(originalColor);forest.ground.material.needsUpdate=true;}
 function installImage(im){if(!im.width||!im.height)throw Error('Imagem inválida');const iw=im.width,ih=im.height;if(iw/ih<.42||iw/ih>.80)throw Error('Usa uma imagem vertical 9:16');
 const panorama=document.createElement('canvas');panorama.width=low?2048:4096;panorama.height=low?512:1024;const ctx=panorama.getContext('2d'),pw=panorama.width/4,ph=panorama.height;
 // Mirror adjacent segments to avoid seams; keep mountain vista upright.
 for(let i=0;i<4;i++){ctx.save();ctx.translate(i*pw+(i%2?pw:0),0);ctx.scale(i%2?-1:1,1);ctx.drawImage(im,0,0,iw,ih*.40,0,0,pw,ph);ctx.restore();}
 const tile=document.createElement('canvas');tile.width=tile.height=low?512:1024;const c=tile.getContext('2d'),n=tile.width/2;for(let y=0;y<2;y++)for(let x=0;x<2;x++){c.save();c.translate(x*n+(x?n:0),y*n+(y?n:0));c.scale(x?-1:1,y?-1:1);c.drawImage(im,iw*.30,ih*.43,iw*.42,ih*.22,0,0,n,n);c.restore();}
 clearPhoto();photoSky=texture(panorama,renderer);photoFloor=texture(tile,renderer);photoFloor.wrapS=photoFloor.wrapT=T.RepeatWrapping;photoFloor.repeat.set(3.2,3.8);forest.ground.material.map=photoFloor;forest.ground.material.color.setHex(0xd6d2b9);forest.ground.material.needsUpdate=true;
 sky=new T.Mesh(new T.CylinderGeometry(33,33,23,64,1,true),new T.MeshBasicMaterial({map:photoSky,side:T.BackSide,fog:false,toneMapped:false,depthWrite:true}));sky.position.y=8.5;sky.rotation.y=Math.PI*.5;root.add(sky);photo=im;
 // Mountains remain world geometry; hide only far synthetic peaks so the original image stays visible.
 for(const child of root.children)if(child.userData.far)child.visible=false;
 return {width:iw,height:ih};
 }
 async function setPhoto(blob){if(!(blob instanceof Blob)||blob.size>12*1024*1024)throw Error('Imagem até 12 MB');const token=++serial,url=URL.createObjectURL(blob);try{const im=new Image();im.src=url;await im.decode();if(token!==serial)return null;return installImage(im);}finally{URL.revokeObjectURL(url);}}
 function resetPhoto(){clearPhoto();for(const child of root.children)if(child.userData.far)child.visible=true;}
 const mist=low?null:new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xdcffff,transparent:true,opacity:.46,depthWrite:false}),40);
 const drop=new T.Object3D();
 if(mist){mist.count=0;mist.visible=false;mist.frustumCulled=false;mist.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(mist);}
 function update(dt,adaptive=false,quiet=false,impact=null){
  forest.shock(quiet||adaptive?null:impact);
  if(mist)mist.visible=!quiet&&!adaptive;
  if(quiet||!(dt>0))return;
  forest.update(dt);waterUniform.value+=Math.min(.08,dt);
  if(!mist?.visible)return;
  for(let i=0;i<40;i++){
   const k=(i*.618034+waterUniform.value*(.83+(i%7)*.09))%1;
   const size=(.055+.013*(i%6))*Math.sin(Math.PI*k);
   drop.position.set(w.x+Math.sin(i*7.9)*w.w*(.46+k*.21),.053+4*k*(1-k)*(.19+.067*(i%5)),fall.position.z+.18+k*(.48+.18*(i%6)));
   drop.scale.set(size,size*.64,size*1.4);drop.updateMatrix();mist.setMatrixAt(i,drop.matrix);
  }
  mist.count=40;mist.instanceMatrix.needsUpdate=true;
 }
 return {root,ground:forest.ground,waterMaterials:[waterMat],update,clearSight:forest.clearSight,setPhoto,resetPhoto,stats:{...forest.stats,ruinBlocks:blockCount,water:true,rockTexture:low?256:512},hasPhoto:()=>!!photo};
}
export function arenaStorage(){const name='arena-hd-v37';function db(){return new Promise((ok,no)=>{const req=indexedDB.open(name,1);req.onupgradeneeded=()=>req.result.createObjectStore('maps');req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error);});}async function op(mode,fn){const d=await db();try{return await new Promise((ok,no)=>{const tx=d.transaction('maps',mode),r=fn(tx.objectStore('maps'));let value;r.onsuccess=()=>{value=r.result};r.onerror=()=>no(r.error);tx.oncomplete=()=>ok(value);tx.onabort=()=>no(tx.error);tx.onerror=()=>no(tx.error);});}finally{d.close();}}return {load:()=>op('readonly',s=>s.get('forest')),save:b=>op('readwrite',s=>s.put(b,'forest')),clear:()=>op('readwrite',s=>s.delete('forest'))};}
