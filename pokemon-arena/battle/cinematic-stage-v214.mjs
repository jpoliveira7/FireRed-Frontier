import {createBeach395} from './beach-v395.mjs?v=608007c';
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
['Jardim imperial','garden',0x9bb7b5,0xb6c4ac,0xb6b79c,0x5c8063,0xffd0b6],
['Santuário de Cristal','cave',0x252a4c,0x465678,0x8497b2,0x4d637e,0x92e8ff],
['Coliseu do Eclipse','ruins',0x342940,0x59465a,0x918075,0x57475c,0xffbd76],
['Observatório Astral','sky',0x343e75,0x657da5,0xa3a5bd,0x6a719d,0xc6baff]];
export function sceneFor(n){return scenes[Number.isInteger(n)&&n>=0&&n<scenes.length?n:0]}
export function createCinematicStage(scene,renderer,low,index){
const [name,kind,sky,fog,floor,edge,accent]=sceneFor(index);if(kind==='beach')return createBeach395(scene,renderer,low);const root=new T.Group();scene.add(root);
const c=document.createElement('canvas'),n=low?256:512;c.width=c.height=n;const cx=c.getContext('2d'),im=cx.createImageData(n,n),color=new T.Color(floor);
const paved=['lab','city','power','sky','ruins','castle'].includes(kind),tile=kind==='sky'?n/4:kind==='ruins'||kind==='castle'?n/6:n/8;
const floorRGB=[color.r,color.g,color.b].map(ch=>ch**(1/2.2)*255),tint=[accent>>16,(accent>>8)&255,accent&255];
const tech=['lab','city','power'].includes(kind),natural=['garden','swamp','lake'].includes(kind);
for(let y=0;y<n;y++)for(let x=0;x<n;x++){const q=(y*n+x)*4,u=x/n,v=y/n,grain=noise(x*.61,y*.61),mass=noise(u*8,v*8),strata=noise(u*21+mass*2,v*16),veins=Math.abs(Math.sin(u*36+v*25+mass*8));let a=.76+mass*.2+strata*.16+(grain-.5)*.08;if(kind==='snow')a=.78+mass*.31+Math.sin(u*38+v*12+mass*6)*.035;else if(kind==='desert'||kind==='beach')a+=.06*Math.sin(v*100+mass*12);else if(kind==='volcano'||kind==='cave')a*=veins<.06?.79:1;let line=1;if(paved){const xx=(x+Math.floor(y/tile)%2*tile/2)%tile,yy=y%tile;line=xx<2||yy<2?.74:1+.11*(noise(Math.floor((x+Math.floor(y/tile)%2*tile/2)/tile),Math.floor(y/tile))-.5);if(xx>=2&&yy>=2&&(xx<5||yy<5))line*=1.08;}else if(kind==='dojo'){line=x%32<2?.68:1+.09*Math.sin(x*.37+mass*6);if(y%128<2&&Math.floor(x/32)%2===0)line*=.8;}let glow=0;
 if(tech&&y%tile<1&&x%tile>tile*.24&&x%tile<tile*.76)glow=.34;
 if(kind==='volcano'&&veins<.027)glow=.48;
 if(index===16&&veins<.045)glow=.29;
 if(natural)line*=.94+.14*mass;
 const value=a*line*(1-glow);
 im.data[q]=floorRGB[0]*value+tint[0]*glow;
 im.data[q+1]=floorRGB[1]*value+tint[1]*glow;
 im.data[q+2]=floorRGB[2]*value+tint[2]*glow;im.data[q+3]=255}cx.putImageData(im,0,0);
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
const waterMaterials=[],waterClock={value:0},animatedLights=[],movingClouds=[],batches=new Map(),d=new T.Object3D();function put(geo,material,x,y,z,sx,sy,sz,a=0){const key=geo.uuid+material.uuid;if(!batches.has(key))batches.set(key,{geo,material,items:[]});d.position.set(x,y,z);d.rotation.set(0,a,0);d.scale.set(sx,sy,sz);d.updateMatrix();batches.get(key).items.push(d.matrix.clone())}
const built=['city','dojo','lab','power','ruins','castle','sky'].includes(kind),water=['lake','beach','swamp'].includes(kind);
for(let j=0;j<(low?12:20);j++){const a=j*Math.PI*2/(low?12:20),x=Math.cos(a)*25,z=Math.sin(a)*25,h=3+noise(j*2.7,index)*8;if(built){continue}else{put(rock,mat,x,h*.25,z,5,h,4,a);if(kind==='snow')put(rock,bright,x,h*.95,z,3,1.3,2.4,a)}}
for(let j=0;j<(low?22:42);j++){let side=j%2?1:-1,x=side*(5.2+noise(j*1.9,4)*7),z=-18+noise(j*3.1,7)*29,h=.5+noise(j,8)*2,a=j*2.399;
if(kind==='cave'){put(cone,mat,x,h*.7,z,.6,h*2,.7,a);if(j%3===0)put(cone,bright,x+.4,h*.3,z+.4,.2,h*.7,.2,a)}
else if(kind==='volcano'||kind==='desert'||kind==='snow'){put(rock,mat,x,h*.3,z,h*.75,h*.55,h*.65,a);if(kind==='volcano'&&j%3===0)put(rock,bright,x,.08,z,.8,.1,.6,a)}
else if(built){continue}
else{const treeH=h*1.8;put(cyl,bark393,x,treeH*.46,z,.19,treeH*.92,.19,a);
 for(let k=0;k<5;k++){const ang=a+k*2.4,rx=Math.cos(ang)*h*.40,rz=Math.sin(ang)*h*.40;put(rock,canopy393,x+rx,treeH*(.79+k*.04),z+rz,h*.51,h*.38,h*.52,ang);}
 if(j%3===0){for(let k=0;k<3;k++)put(cone,mat,x+.28*k,.23,z+.14*k,.12,.46,.17,a+k*1.4);}
 if(water&&j%4===0)put(rock,dark,x-side*.5,.15,z,.55,.35,.85,a);
}}
if(water){const m=new T.MeshStandardMaterial({color:edge,metalness:.18,roughness:.28});waterMaterials.push(m);m.onBeforeCompile=sh=>{sh.uniforms.flow393=waterClock;sh.vertexShader='varying vec2 water393;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwater393=uv;');sh.fragmentShader='uniform float flow393; varying vec2 water393;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat wave393=sin(water393.x*93.0+water393.y*42.0+flow393*1.4)+sin(water393.y*151.0-flow393*1.9); diffuseColor.rgb*=0.96+wave393*0.035;');};for(const sign of [-1,1]){const p=new T.Mesh(new T.PlaneGeometry(9,38),m);p.rotation.x=-Math.PI/2;p.position.set(sign*12,.025,-4);root.add(p)}}

// Distant silhouettes provide layered perspective instead of a single wall.
for(let j=0;j<(low?9:15);j++){
 const a=j*Math.PI*2/(low?9:15),x=Math.cos(a)*32,z=Math.sin(a)*32,h=9+noise(j*4.1,index+2)*9;
 if(['snow','desert','volcano','lake','ruins','forest','garden','beach','swamp'].includes(kind)){
  put(rock,dark,x,h*.22-1,z,8,h*.79,7,a);
  if(kind==='snow')put(rock,bright,x,h*.7,z,4.6,h*.24,4.2,a);
 }else if(kind==='city'){
  put(box,dark,x,h*.42,z,3.8,h*.9,4.4,a);
  for(let k=0;k<4;k++)put(box,bright,x,h*.25+k*1.1,z+2.22,2.4,.07,.06,a);
 }
}
for(const sign of [-1,1])for(let j=0;j<(low?4:7);j++){
 const x=sign*(7.3+noise(j*4,9)*2),z=-15+j*4.5,h=1.6+noise(j*3,2)*2.4,a=.47+j*2.399;
 if(kind==='snow'){put(cyl,dark,x,h*.62,z,.11,h*1.24,.11,a);for(let k=0;k<4;k++){const w=h*(.48-k*.085),y=h*(.55+k*.22);put(pine,pineMat,x,y,z,w,h*.53,w,a+k*.5);put(pine,bright,x,y+h*.085,z,w*.85,h*.47,w*.85,a+k*.5)}if(j%2===0)put(rock,dark,x-sign*1.25,.14,z,.7,.43,1.15,a)}
 else if(kind==='cave'){put(stalactite,dark,x,5.4,z,.67,2.6,.67,a);put(cone,bright,x+.45,.55,z+.45,.32,1.1,.32,a)}
 else if(kind==='volcano'){put(rock,dark,x,.25,z,1.2,.65,1.45,a);put(box,bright,x+sign*.67,.028,z,.28,.028,3.3,a)}
 else if(['ruins','castle','dojo'].includes(kind)){continue}
 else if(kind==='beach'){put(cyl,dark,x,h*.67,z,.13,h*1.34,.13,a);for(let k=0;k<5;k++)put(sphere,mat,x+Math.sin(k*1.26)*.53,h*1.4,z+Math.cos(k*1.26)*.53,.65,.12,.32,k*1.26)}
 else if(kind==='garden'){put(cyl,dark,x,h*.65,z,.19,h*1.3,.19,a);put(sphere,bright,x,h*1.27,z,.8,.57,.8,a)}
}

// 48.4.1: unique architecture with a clear combat lane and instanced props.
const solid=(hex,roughness=.85,metalness=0)=>new T.MeshStandardMaterial({color:hex,roughness,metalness});
const emit=(hex,power=.65)=>{const m=new T.MeshStandardMaterial({color:hex,emissive:hex,emissiveIntensity:power,roughness:.5});animatedLights.push({m,power,phase:animatedLights.length*1.9});return m;};
const slab=(m,x,y,z,w,h,d,a=0)=>put(box,m,x,y,z,w,h,d,a);
const round=(m,x,y,z,w,h,d,a=0)=>put(cyl,m,x,y,z,w,h,d,a);
const band=(m,r,w)=>{const g=new T.RingGeometry(r-w,r,low?48:80);g.rotateX(-Math.PI/2);put(g,m,0,.026,0,1,1,1);};
const brass=solid(0xc3a36a,.48,.55),steel=solid(0x41586d,.48,.52),ivory=solid(0xd5d7cf),cyan=emit(0x71eaff);
if(built){
 const trim=kind==='dojo'?brass:kind==='sky'?brass:kind==='ruins'?mat:kind==='castle'?solid(0x82718e):cyan;
 band(trim,4.35,.055);band(trim,3.98,.026);
 for(const sign of [-1,1]){for(let j=0;j<5;j++)slab(trim,sign*5.7,.022,-10+j*5,.065,.016,2.7);slab(dark,sign*7.2,.025,0,.42,.035,34);}
}
if(kind==='sky'){
 const cloud=solid(0xe9f3ff),glass=solid(0x87b8d2,.34,.25);cloud.userData.livingCloud490=true;
 for(const sign of [-1,1]){
  slab(steel,sign*10,.17,0,.65,.34,36);slab(ivory,sign*10,.4,0,.9,.13,36);
  for(let j=0;j<(low?7:11);j++){let z=-16+j*32/(low?6:10);slab(steel,sign*10,.92,z,.20,1.05,.2);slab(brass,sign*10,1.47,z,.36,.14,.36);}
  slab(glass,sign*10,1.18,0,.12,.12,33);slab(brass,sign*10,.72,0,.13,.10,33);
  for(const z of [-18,18]){round(steel,sign*12,1.1,z,1.15,2.2,1.15);round(ivory,sign*12,2.45,z,1.45,.5,1.45);round(glass,sign*12,3.1,z,.9,1,.9);round(brass,sign*12,3.72,z,1.05,.18,1.05);}
 }
 for(let j=0;j<(low?12:24);j++){const a=j*2.399,r=24+noise(j,71)*11,x=Math.cos(a)*r,z=Math.sin(a)*r,y=-1.2+noise(j,72)*6;for(let k=0;k<3;k++)put(sphere,cloud,x+k*1.9,y+noise(j,k)*.8,z+k*.5,3.1+noise(j,k+5)*2,1.05+noise(j,k+6),2.6,a);}
 for(const z of [-20,20]){slab(steel,0,.16,z,20,.32,.5);slab(brass,0,.37,z,20,.10,.55);}
}else if(kind==='dojo'){
 const wood=solid(0x693b29),roof=solid(0x3e3036),paper=emit(0xffddb0,.16),red=solid(0x9b443a);
 for(const sign of [-1,1]){
  for(let j=0;j<6;j++){const z=-17+j*6.8;slab(wood,sign*9,2.25,z,.48,4.5,.48);slab(roof,sign*9,4.6,z,.75,.32,.75);if(j<5){slab(paper,sign*9,2.3,z+3.4,.12,3.6,6.1);for(let k=0;k<5;k++)slab(wood,sign*8.9,2.3,z+.8+k*1.3,.16,3.65,.07);for(let k=0;k<3;k++)slab(wood,sign*8.9,1+k*1.1,z+3.4,.16,.07,6.1);}round(red,sign*8.2,3.4,z,.38,.72,.38);round(brass,sign*8.2,3.82,z,.43,.12,.43);}
  slab(roof,sign*9.4,4.85,0,2.7,.35,36);slab(red,sign*8.1,4.6,0,.2,.17,36);
 }
 for(const z of [-19,19]){slab(wood,0,4.6,z,18,.5,.5);for(const x of [-5,5]){slab(wood,x,2.3,z,.5,4.6,.5);slab(red,x,3.5,z+.25,2.1,1.8,.12);}}
}else if(kind==='city'){
 const navy=solid(0x25334d,.65,.25),violet=emit(0xb875ff,.8),win=emit(0xffc28a,.38),glass581=solid(0x36536c,.42,.3),amber581=emit(0xffbc78,.5);
 for(let j=0;j<(low?10:18);j++){const a=j*2.399,r=19+noise(j,18)*10,x=Math.cos(a)*r,z=Math.sin(a)*r,h=5+noise(j,19)*10,w=2.1+noise(j,20)*2;slab(navy,x,h/2,z,w,h,w,a);slab(steel,x,h+.13,z,w*1.08,.26,w*1.08,a);for(let k=0;k<Math.floor(h/1.35);k++){slab(k%3===0?violet:win,x,.85+k*1.35,z,w*.82,.13,w*1.015,a);slab(cyan,x,.85+k*1.35,z,w*1.015,.13,w*.8,a);}}
 for(const sign of [-1,1])for(let j=0;j<5;j++){const z=-15+j*7.5;slab(steel,sign*8,1.5,z,.17,3,.17);slab(cyan,sign*7.5,3,z,1.1,.12,.18);slab(navy,sign*9,.25,z,1.8,.5,2.8);}
 // Layered city silhouettes and illuminated street frontage outside the fight lane.
 for(const sign of [-1,1])for(let j=0;j<(low?3:6);j++){const z=-17+j*(low?15:6.8),x=sign*(13.4+noise(j+12,sign+5)*2),h=3.8+noise(j+7,sign+3)*5.5,w=2.7+noise(j,11)*1.6;slab(glass581,x,h*.5,z,w,h,4.0);slab(steel,x,h+.12,z,w+.2,.24,4.2);for(let k=0;k<(low?2:4);k++){const y=.85+k*(h-.9)/(low?2:4);slab(k%2?cyan:violet,x-sign*(w*.5+.025),y,z,.055,.12,3.3);}slab(amber581,x-sign*(w*.5+.04),h*.65,z,.08,.56,1.5);}
 for(const sign of [-1,1]){slab(steel,sign*9.8,.08,0,.7,.15,36);slab(cyan,sign*9.45,.17,0,.055,.045,35);}
}else if(kind==='lab'||kind==='power'){
 const shell=kind==='lab'?solid(0x9aafb9,.55,.3):solid(0x53626a,.64,.45),signal=kind==='lab'?cyan:emit(0xffbe47,.7);
 for(const sign of [-1,1]){
  slab(steel,sign*11,.38,0,2,.75,35);slab(shell,sign*12,2.8,0,.6,5.6,35);slab(signal,sign*11.65,4.5,0,.1,.11,35);
  for(let j=0;j<5;j++){let z=-14+j*7;slab(steel,sign*11.55,2.8,z,.8,5.6,.5);slab(shell,sign*9.2,.8,z,1.5,1.6,2.2);slab(dark,sign*9.2,1.7,z,1.55,.18,2.25);for(let k=0;k<3;k++)slab(signal,sign*8.42,.65+k*.33,z,.045,.09,1.4);
   if(kind==='lab'){slab(steel,sign*11.55,2.7,z+2.7,.18,2,3.3);slab(cyan,sign*11.43,2.7,z+2.7,.04,1.65,2.9);}
   else{round(steel,sign*10.1,2.6,z,.55,2.3,.55);for(let k=0;k<5;k++)round(shell,sign*10.1,1.8+k*.38,z,.85,.14,.85);round(signal,sign*10.1,3.85,z,.52,.36,.52);}
  }
 }
 for(const z of [-19,19]){slab(steel,0,5,z,24,.7,.7);slab(signal,0,4.56,z,22,.12,.22);}
}else if(kind==='ruins'||kind==='castle'){
 const stone=kind==='ruins'?solid(0x99917d):solid(0x4c445b),cap=kind==='ruins'?solid(0xb5ab8e):solid(0x80738a),lamp=emit(kind==='ruins'?0xffcf83:0xc38fff,.6);
 for(const sign of [-1,1])for(let j=0;j<5;j++){const z=-16+j*8,h=kind==='ruins'&&j%3===0?2.3:4.7;slab(stone,sign*9,.2,z,1.65,.4,1.65);for(let k=0;k<Math.ceil(h/.75);k++)round(k%2===0?stone:cap,sign*9,.48+k*.71,z,.62,.68,.62);slab(cap,sign*9,h+.38,z,1.65,.32,1.65);if(j<4&&h>4){slab(stone,sign*9,4.85,z+4,1,.7,7.9);for(let k=0;k<4;k++)slab(cap,sign*9,5.3,z+1+k*1.8,1.18,.18,1.2);}if(kind==='castle'){round(lamp,sign*8.2,2.4,z,.2,.65,.2);slab(stone,sign*11,1.4,z+3,1.5,2.8,5.2);}else{for(let k=0;k<3;k++)put(rock,mat,sign*(8.1+k*.6),.2,z+2+k*.8,.5,.5,.7,k);}}
 for(const z of [-20,20])for(const x of [-8,8]){slab(stone,x,3,z,3.4,6,3.4);slab(cap,x,6.15,z,3.8,.3,3.8);if(kind==='castle')for(let k=0;k<3;k++)slab(stone,x-1.3+k*1.3,6.55,z,.65,.8,3.6);}
}
if(['cave','volcano','desert','lake','swamp','garden','snow'].includes(kind)){
 const vegetation=solid(kind==='garden'?0x668d54:kind==='swamp'?0x526d49:0x6a8255);
 for(const sign of [-1,1])for(let j=0;j<(low?5:9);j++){
  const z=-18+j*36/(low?4:8),x=sign*(11+noise(j,93)*4),v=noise(j,94),a=j*2.4;
  if(kind==='cave'){put(rock,dark,x,2,z,2.8,4,2.1,a);for(let k=0;k<3;k++)put(cone,bright,x+sign*k*.45,.45+k*.22,z+k*.3,.24+k*.14,1.1+k*.5,.34+k*.12,a+k);}
  else if(kind==='volcano'){put(rock,dark,x,1,z,2.4,2.4,2.9,a);slab(bright,x-sign*1.7,.034,z,1,.03,3.1,a);}
  else if(kind==='desert'){put(rock,mat,x,1.6+v,z,2.4,3.4+v,1.8,a);put(rock,dark,x-sign*.7,.4,z+1.6,1.5,.8,1.2,a);}
  else if(kind==='snow'){put(rock,bright,x,.45,z,1.9,.85,1.35,a);put(rock,dark,x+sign*.2,.2,z,1.8,.35,1.4,a);}
  else {for(let k=0;k<4;k++)put(rock,vegetation,x+Math.cos(k*2.4)*.7,.24+k*.06,z+Math.sin(k*2.4)*.7,.65,.5,.65,a+k);if(kind==='garden'){round(mat,x,.55,z,.55,1.1,.55);round(bright,x,1.15,z,.65,.16,.65);}}
 }
}

const hide395=new T.Matrix4().makeScale(0,0,0);
for(const v of batches.values()){const mesh=new T.InstancedMesh(v.geo,v.material,v.items.length);v.geo.computeBoundingSphere();v.geo.computeBoundingBox();const halfY=(v.geo.boundingBox.max.y-v.geo.boundingBox.min.y)/2;v.bounds=v.items.map(m=>{const b=v.geo.boundingSphere.clone().applyMatrix4(m);return {center:b.center.toArray(),radius:b.radius,flat:halfY*Math.abs(m.elements[5])<.08}});v.hidden=new Set();v.mesh=mesh;v.items.forEach((m,j)=>mesh.setMatrixAt(j,m));mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;mesh.castShadow=false;mesh.computeBoundingSphere();root.add(mesh);if(v.material.userData.livingCloud490)movingClouds.push(mesh)}
function clearSight(camera,subjects){for(const b of batches.values()){let dirty=false;for(let i=0;i<b.bounds.length;i++){const v=b.bounds[i],hide=!v.flat&&subjects.some(p=>blocksSight395(camera,p,v.center,v.radius+.12));if(hide===b.hidden.has(i))continue;b.mesh.setMatrixAt(i,hide?hide395:b.items[i]);if(hide)b.hidden.add(i);else b.hidden.delete(i);dirty=true;}if(dirty)b.mesh.instanceMatrix.needsUpdate=true;}}
return {root,ground,waterMaterials,clearSight,update(dt){const d=Math.max(0,Math.min(.1,dt||0));const quiet=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;if(quiet)return;waterClock.value+=d;const t=waterClock.value;for(const {m,power,phase} of animatedLights)m.emissiveIntensity=power*(.92+.08*Math.sin(t*.8+phase));for(const m of movingClouds)m.position.x=2.2*Math.sin(t*.075);},setPhoto:async()=>{throw Error('Imagem personalizada disponível na Floresta de Viridian')},resetPhoto(){},stats:{name,kind,batches:batches.size,textureSize:n},hasPhoto:()=>false};
}