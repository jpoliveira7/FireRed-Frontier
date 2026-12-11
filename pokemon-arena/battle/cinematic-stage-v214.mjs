import {createBeach395} from './beach-v395.mjs?v=395000';
import {blocksSight395} from './view-v395.mjs?v=395000';
import * as T from 'three';
import {noise,barkPixel} from './forest-materials-v32.mjs';
export const scenes=[
['Floresta de Viridian','forest',0xa4c6b5,0xabc8ad,0x9b9368,0x4d6852,0xffe6bc],
['Caverna lunar','cave',0x22273d,0x383c54,0x858796,0x52566f,0xb6b8ec],
['Ilha Cinnabar','volcano',0x9e675b,0x875b55,0x9c6a50,0x51454a,0xffc08a],
['Lago Cerúleo','lake',0x8dbecf,0xa0c9d2,0xb5b49b,0x447f82,0xe0f3ff],
['Praia tropical','beach',0x9ed4e4,0xbadad7,0xd3be91,0x3c9baa,0xffe8b6],
['Templo em ruínas','ruins',0xa2b4b1,0x9fae9c,0xaba18a,0x6a7165,0xffdfaa],
['Cidade neon','city',0x17223f,0x263452,0x4a5269,0x394765,0x93dfff],
['Montanha nevada','snow',0xb7d2e8,0xc0d9eb,0xd7e3e7,0x819bb9,0xf5f8ff],
['Pântano sombrio','swamp',0x385358,0x49665c,0x76866d,0x3e6154,0xc5dcb2],
['Dojo de torneio','dojo',0x443746,0x64504b,0xb49274,0x725947,0xffd499],
['Laboratório futurista','lab',0x20394d,0x3c6271,0x91a7af,0x405e78,0x9ff1e7],
['Deserto rochoso','desert',0xd9ac8a,0xcf9978,0xc8a16c,0xa77b5c,0xffe1ad],
['Castelo assombrado','castle',0x26263f,0x49405b,0x82768d,0x484255,0xd8b4ef],
['Plataforma nas nuvens','sky',0x91bde6,0xc5dcee,0xc5c7c7,0x9cabc0,0xffedc4],
['Central elétrica','power',0x293848,0x4e6970,0x87938c,0x4c6169,0xffe07f],
['Jardim imperial','garden',0x9bb7b5,0xb6c4ac,0xb6b79c,0x5c8063,0xffd0b6]];
export function sceneFor(n){return scenes[Number.isInteger(n)&&n>=0&&n<scenes.length?n:0]}
export function createCinematicStage(scene,renderer,low,index){
const [name,kind,sky,fog,floor,edge,accent]=sceneFor(index);if(kind==='beach')return createBeach395(scene,renderer,low);const root=new T.Group();scene.add(root);
const c=document.createElement('canvas'),n=low?256:512;c.width=c.height=n;const cx=c.getContext('2d'),im=cx.createImageData(n,n),color=new T.Color(floor);
for(let y=0;y<n;y++)for(let x=0;x<n;x++){const q=(y*n+x)*4,u=x/n,v=y/n,grain=noise(x*.61,y*.61),mass=noise(u*8,v*8),strata=noise(u*21+mass*2,v*16),veins=Math.abs(Math.sin(u*36+v*25+mass*8));let a=.76+mass*.2+strata*.16+(grain-.5)*.08;if(kind==='snow')a=.78+mass*.31+Math.sin(u*38+v*12+mass*6)*.035;else if(kind==='desert'||kind==='beach')a+=.06*Math.sin(v*100+mass*12);else if(kind==='volcano'||kind==='cave')a*=veins<.06?.79:1;let line=['dojo','lab','city','power','sky','ruins','castle'].includes(kind)&&((x%64)<2||(y%64)<2)?.65:1;im.data[q]=Math.min(255,color.r**(1/2.2)*255*a*line);im.data[q+1]=Math.min(255,color.g**(1/2.2)*255*a*line);im.data[q+2]=Math.min(255,color.b**(1/2.2)*255*a*line);im.data[q+3]=255}cx.putImageData(im,0,0);
const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(4,5);tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
const ground=new T.Mesh(new T.PlaneGeometry(44,52),new T.MeshStandardMaterial({map:tex,roughness:.92,bumpMap:low?null:tex,bumpScale:.035}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;root.add(ground);
const mat=new T.MeshStandardMaterial({color:edge,roughness:.94}),bright=new T.MeshStandardMaterial({color:accent,roughness:.7,emissive:accent,emissiveIntensity:.13}),dark=new T.MeshStandardMaterial({color:new T.Color(edge).multiplyScalar(.48),roughness:.99});
const stalactite=new T.ConeGeometry(1,1,low?6:9);stalactite.rotateX(Math.PI);
const rock=new T.IcosahedronGeometry(1,low?0:1),box=new T.BoxGeometry(1,1,1),cone=new T.ConeGeometry(1,1,low?6:9),cyl=new T.CylinderGeometry(.7,1,1,low?6:10),sphere=new T.SphereGeometry(1,low?8:12,low?5:8);
// Reusable irregular branch geometry; multiple tiers make the snowline silhouette.
function pine393(){
 const pos=[],idx=[],facets=low?14:22,rings=[[.0,0.03],[.12,.83],[.32,.58],[.62,.31],[1,0.0]];
 for(let j=0;j<rings.length;j++)for(let k=0;k<facets;k++){
  const [y,r]=rings[j],a=k*Math.PI*2/facets,radius=r*(k%2?.71:1.05)*(1+.10*Math.sin(k*4.7+j));
  pos.push(Math.cos(a)*radius,y-.5+(k%2?-.035:.02)*r,Math.sin(a)*radius)
 }
 for(let j=0;j<rings.length-1;j++)for(let k=0;k<facets;k++){const a=j*facets+k,b=j*facets+(k+1)%facets,c=a+facets,d=b+facets;idx.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g
}
const pine=kind==='snow'?pine393():cone,pineMat=kind==='snow'?new T.MeshStandardMaterial({color:0x456775,roughness:1}):mat;
let bark393=dark,canopy393=mat;
if(['lake','swamp','garden'].includes(kind)){
 const b=document.createElement('canvas');b.width=96;b.height=192;const ctx=b.getContext('2d'),image=ctx.createImageData(b.width,b.height);
 for(let y=0;y<b.height;y++)for(let x=0;x<b.width;x++){const i=(y*b.width+x)*4,c=barkPixel(x/b.width,y/b.height);image.data.set([...c,255],i)}ctx.putImageData(image,0,0);
 const map=new T.CanvasTexture(b);map.colorSpace=T.SRGBColorSpace;bark393=new T.MeshStandardMaterial({map,roughness:1});
 canopy393=new T.MeshStandardMaterial({color:edge,roughness:.95});
 canopy393.onBeforeCompile=sh=>{sh.vertexShader='varying vec3 leaf393;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nleaf393=position;');sh.fragmentShader='varying vec3 leaf393;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat fleck393=sin(leaf393.x*44.0+sin(leaf393.y*29.0))*sin(leaf393.z*51.0);diffuseColor.rgb*=0.9+0.14*fleck393+0.13*leaf393.y;');};
}
const waterClock={value:0},batches=new Map(),d=new T.Object3D();function put(geo,material,x,y,z,sx,sy,sz,a=0){const key=geo.uuid+material.uuid;if(!batches.has(key))batches.set(key,{geo,material,items:[]});d.position.set(x,y,z);d.rotation.set(0,a,0);d.scale.set(sx,sy,sz);d.updateMatrix();batches.get(key).items.push(d.matrix.clone())}
const built=['city','dojo','lab','power','ruins','castle','sky'].includes(kind),water=['lake','beach','swamp'].includes(kind);
for(let j=0;j<(low?12:20);j++){const a=j*Math.PI*2/(low?12:20),x=Math.cos(a)*25,z=Math.sin(a)*25,h=3+noise(j*2.7,index)*8;if(built){put(box,mat,x,h/2,z,3+noise(j,3)*2,h,3,a);put(box,bright,x,h*.68,z,3.05,.08,3.05,a)}else{put(rock,mat,x,h*.25,z,5,h,4,a);if(kind==='snow')put(rock,bright,x,h*.95,z,3,1.3,2.4,a)}}
for(let j=0;j<(low?22:42);j++){let side=j%2?1:-1,x=side*(5.2+noise(j*1.9,4)*7),z=-18+noise(j*3.1,7)*29,h=.5+noise(j,8)*2,a=j*2.399;
if(kind==='cave'){put(cone,mat,x,h*.7,z,.6,h*2,.7,a);if(j%3===0)put(cone,bright,x+.4,h*.3,z+.4,.2,h*.7,.2,a)}
else if(kind==='volcano'||kind==='desert'||kind==='snow'){put(rock,mat,x,h*.3,z,h*.75,h*.55,h*.65,a);if(kind==='volcano'&&j%3===0)put(rock,bright,x,.08,z,.8,.1,.6,a)}
else if(built){if(j%3===0){put(box,mat,x,1.35,z,.8,2.7,.8,a);put(box,bright,x,2.7,z,.95,.15,.95,a)}else put(box,dark,x,.3,z,1.4,.6,.8,a)}
else{const treeH=h*1.8;put(cyl,bark393,x,treeH*.46,z,.19,treeH*.92,.19,a);
 for(let k=0;k<5;k++){const ang=a+k*2.4,rx=Math.cos(ang)*h*.40,rz=Math.sin(ang)*h*.40;put(rock,canopy393,x+rx,treeH*(.79+k*.04),z+rz,h*.51,h*.38,h*.52,ang);}
 if(j%3===0){for(let k=0;k<3;k++)put(cone,mat,x+.28*k,.23,z+.14*k,.12,.46,.17,a+k*1.4);}
 if(water&&j%4===0)put(rock,dark,x-side*.5,.15,z,.55,.35,.85,a);
}}
if(water){const m=new T.MeshStandardMaterial({color:edge,metalness:.18,roughness:.28});m.onBeforeCompile=sh=>{sh.uniforms.flow393=waterClock;sh.vertexShader='varying vec2 water393;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwater393=uv;');sh.fragmentShader='uniform float flow393; varying vec2 water393;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat wave393=sin(water393.x*93.0+water393.y*42.0+flow393*1.4)+sin(water393.y*151.0-flow393*1.9); diffuseColor.rgb*=0.96+wave393*0.035;');};for(const sign of [-1,1]){const p=new T.Mesh(new T.PlaneGeometry(9,38),m);p.rotation.x=-Math.PI/2;p.position.set(sign*12,.025,-4);root.add(p)}}
if(built){for(const sign of [-1,1])for(let j=0;j<7;j++)put(box,bright,sign*4.9,.035,-12+j*4,.08,.04,2.4)}
// Distant silhouettes provide layered perspective instead of a single wall.
for(let j=0;j<(low?9:15);j++){
 const a=j*Math.PI*2/(low?9:15),x=Math.cos(a)*32,z=Math.sin(a)*32,h=9+noise(j*4.1,index+2)*9;
 if(['snow','desert','volcano','lake','ruins','forest','garden','beach','swamp'].includes(kind)){
  put(rock,dark,x,h*.22-1,z,8,h*.79,7,a);
  if(kind==='snow')put(rock,bright,x,h*.7,z,4.6,h*.24,4.2,a);
 }else if(['city','lab','power'].includes(kind)){
  put(box,dark,x,h*.42,z,3.8,h*.9,4.4,a);
  for(let k=0;k<4;k++)put(box,bright,x,h*.25+k*1.1,z+2.22,2.4,.07,.06,a);
 }
}
for(const sign of [-1,1])for(let j=0;j<(low?4:7);j++){
 const x=sign*(7.3+noise(j*4,9)*2),z=-15+j*4.5,h=1.6+noise(j*3,2)*2.4,a=.47+j*2.399;
 if(kind==='snow'){put(cyl,dark,x,h*.62,z,.11,h*1.24,.11,a);for(let k=0;k<4;k++){const w=h*(.48-k*.085),y=h*(.55+k*.22);put(pine,pineMat,x,y,z,w,h*.53,w,a+k*.5);put(pine,bright,x,y+h*.085,z,w*.85,h*.47,w*.85,a+k*.5)}if(j%2===0)put(rock,dark,x-sign*1.25,.14,z,.7,.43,1.15,a)}
 else if(kind==='cave'){put(stalactite,dark,x,5.4,z,.67,2.6,.67,a);put(cone,bright,x+.45,.55,z+.45,.32,1.1,.32,a)}
 else if(kind==='volcano'){put(rock,dark,x,.25,z,1.2,.65,1.45,a);put(box,bright,x+sign*.67,.028,z,.28,.028,3.3,a)}
 else if(['ruins','castle','dojo'].includes(kind)){put(cyl,mat,x,1.6,z,.58,3.2,.58,a);put(box,dark,x,.18,z,.88,.36,.88,a);put(box,bright,x,3.26,z,.77,.16,.77,a)}
 else if(kind==='beach'){put(cyl,dark,x,h*.67,z,.13,h*1.34,.13,a);for(let k=0;k<5;k++)put(sphere,mat,x+Math.sin(k*1.26)*.53,h*1.4,z+Math.cos(k*1.26)*.53,.65,.12,.32,k*1.26)}
 else if(kind==='garden'){put(cyl,dark,x,h*.65,z,.19,h*1.3,.19,a);put(sphere,bright,x,h*1.27,z,.8,.57,.8,a)}
}
const hide395=new T.Matrix4().makeScale(0,0,0);
for(const v of batches.values()){const mesh=new T.InstancedMesh(v.geo,v.material,v.items.length);v.geo.computeBoundingSphere();v.bounds=v.items.map(m=>{const b=v.geo.boundingSphere.clone().applyMatrix4(m);return {center:b.center.toArray(),radius:b.radius}});v.hidden=new Set();v.mesh=mesh;v.items.forEach((m,j)=>mesh.setMatrixAt(j,m));mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;mesh.castShadow=false;mesh.computeBoundingSphere();root.add(mesh)}
function clearSight(camera,subjects){for(const b of batches.values()){let dirty=false;for(let i=0;i<b.bounds.length;i++){const v=b.bounds[i],hide=subjects.some(p=>blocksSight395(camera,p,v.center,v.radius+.12));if(hide===b.hidden.has(i))continue;b.mesh.setMatrixAt(i,hide?hide395:b.items[i]);if(hide)b.hidden.add(i);else b.hidden.delete(i);dirty=true;}if(dirty)b.mesh.instanceMatrix.needsUpdate=true;}}
return {clearSight,update(dt){waterClock.value+=Math.max(0,Math.min(.1,dt||0));},setPhoto:async()=>{throw Error('Imagem personalizada disponível na Floresta de Viridian')},resetPhoto(){},stats:{name,kind,batches:batches.size,textureSize:n},hasPhoto:()=>false};
}