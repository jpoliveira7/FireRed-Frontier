import * as T from 'three';
import {noise} from './forest-materials-v32.mjs';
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
const [name,kind,sky,fog,floor,edge,accent]=sceneFor(index),root=new T.Group();scene.add(root);
const c=document.createElement('canvas'),n=low?256:512;c.width=c.height=n;const cx=c.getContext('2d'),im=cx.createImageData(n,n),color=new T.Color(floor);
for(let y=0;y<n;y++)for(let x=0;x<n;x++){const q=(y*n+x)*4,a=.72+noise(x*.045,y*.045)*.37+noise(x*.61,y*.61)*.12;let line=['dojo','lab','city','power','sky','ruins','castle'].includes(kind)&&((x%64)<2||(y%64)<2)?.65:1;im.data[q]=Math.min(255,color.r**(1/2.2)*255*a*line);im.data[q+1]=Math.min(255,color.g**(1/2.2)*255*a*line);im.data[q+2]=Math.min(255,color.b**(1/2.2)*255*a*line);im.data[q+3]=255}cx.putImageData(im,0,0);
const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(4,5);tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
const ground=new T.Mesh(new T.PlaneGeometry(44,52),new T.MeshStandardMaterial({map:tex,roughness:.92,bumpMap:low?null:tex,bumpScale:.035}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;root.add(ground);
const mat=new T.MeshStandardMaterial({color:edge,roughness:.94}),bright=new T.MeshStandardMaterial({color:accent,roughness:.7,emissive:accent,emissiveIntensity:.13}),dark=new T.MeshStandardMaterial({color:new T.Color(edge).multiplyScalar(.48),roughness:.99});
const rock=new T.IcosahedronGeometry(1,low?0:1),box=new T.BoxGeometry(1,1,1),cone=new T.ConeGeometry(1,1,low?6:9),cyl=new T.CylinderGeometry(.7,1,1,low?6:10),sphere=new T.SphereGeometry(1,low?8:12,low?5:8);
const batches=new Map(),d=new T.Object3D();function put(geo,material,x,y,z,sx,sy,sz,a=0){const key=geo.uuid+material.uuid;if(!batches.has(key))batches.set(key,{geo,material,items:[]});d.position.set(x,y,z);d.rotation.set(0,a,0);d.scale.set(sx,sy,sz);d.updateMatrix();batches.get(key).items.push(d.matrix.clone())}
const built=['city','dojo','lab','power','ruins','castle','sky'].includes(kind),water=['lake','beach','swamp'].includes(kind);
for(let j=0;j<(low?12:20);j++){const a=j*Math.PI*2/(low?12:20),x=Math.cos(a)*25,z=Math.sin(a)*25,h=3+noise(j*2.7,index)*8;if(built){put(box,mat,x,h/2,z,3+noise(j,3)*2,h,3,a);put(box,bright,x,h*.68,z,3.05,.08,3.05,a)}else{put(rock,mat,x,h*.25,z,5,h,4,a);if(kind==='snow')put(rock,bright,x,h*.95,z,3,1.3,2.4,a)}}
for(let j=0;j<(low?22:42);j++){let side=j%2?1:-1,x=side*(5.2+noise(j*1.9,4)*7),z=-18+noise(j*3.1,7)*29,h=.5+noise(j,8)*2,a=j*2.399;
if(kind==='cave'){put(cone,mat,x,h*.7,z,.6,h*2,.7,a);if(j%3===0)put(cone,bright,x+.4,h*.3,z+.4,.2,h*.7,.2,a)}
else if(kind==='volcano'||kind==='desert'||kind==='snow'){put(rock,mat,x,h*.3,z,h*.75,h*.55,h*.65,a);if(kind==='volcano'&&j%3===0)put(rock,bright,x,.08,z,.8,.1,.6,a)}
else if(built){if(j%3===0){put(box,mat,x,1.35,z,.8,2.7,.8,a);put(box,bright,x,2.7,z,.95,.15,.95,a)}else put(box,dark,x,.3,z,1.4,.6,.8,a)}
else{put(cyl,dark,x,h*.65,z,.14,h*1.3,.14,a);put(sphere,mat,x,h*1.4,z,h*.65,h*.5,h*.65,a);if(j%3===0)put(sphere,bright,x,h*1.5,z,.23,.22,.23,a)}}
if(water){const m=new T.MeshStandardMaterial({color:edge,metalness:.2,roughness:.25});for(const sign of [-1,1]){const p=new T.Mesh(new T.PlaneGeometry(9,38),m);p.rotation.x=-Math.PI/2;p.position.set(sign*12,.025,-4);root.add(p)}}
if(built){for(const sign of [-1,1])for(let j=0;j<7;j++)put(box,bright,sign*4.9,.035,-12+j*4,.08,.04,2.4)}
for(const v of batches.values()){const mesh=new T.InstancedMesh(v.geo,v.material,v.items.length);v.items.forEach((m,j)=>mesh.setMatrixAt(j,m));mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;mesh.castShadow=false;mesh.computeBoundingSphere();root.add(mesh)}
return {update(){},setPhoto:async()=>{throw Error('Imagem personalizada disponível na Floresta de Viridian')},resetPhoto(){},stats:{name,kind,batches:batches.size,textureSize:n},hasPhoto:()=>false};
}