import * as T from 'three';
import {noise,barkPixel} from './forest-materials-v32.mjs';
import {blocksSight395} from './view-v395.mjs?v=395000';
const TAU=Math.PI*2;
const coast=(a)=>1+.075*Math.sin(a*3+.6)+.045*Math.sin(a*7+1.2);
function rings(outer,inner=0,y=0,segments=112){
 const pos=[],uv=[],idx=[];
 for(let j=0;j<2;j++)for(let i=0;i<=segments;i++){
  const t=i/segments,a=t*TAU,r=coast(a)*(j?outer:inner),x=Math.cos(a)*13*r,z=Math.sin(a)*17*r;
  pos.push(x,y,z);uv.push(x*.12,z*.12);
 }
 for(let i=0;i<segments;i++){let a=i,b=i+1,c=i+segments+1,d=c+1;idx.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
function map393(renderer,w,h,pixel){
 const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d'),im=ctx.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,v=pixel(x/w,y/h);im.data[i]=v[0];im.data[i+1]=v[1];im.data[i+2]=v[2];im.data[i+3]=255}
 ctx.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t;
}
function palmFrond(low){
 const v=[],idx=[],n=low?8:13;
 function tri(a,b,c){const i=v.length/3;v.push(...a,...b,...c);idx.push(i,i+1,i+2)}
 const line=t=>[0,.73*Math.sin(t*Math.PI)-.42*t*t,2.25*t];
 for(let i=0;i<n;i++){
  const t=i/n,u=(i+1)/n,p=line(t),q=line(u),w=.46*Math.sin(Math.PI*(t+.035))*(1-.22*t);
  for(const sign of [-1,1]){
   const edge=[sign*w,p[1]-.18*w,p[2]+.38*(1-t)],tip=[sign*w*.65,q[1]-.12*w,q[2]+.25*(1-t)];
   tri(p,edge,q);tri(edge,tip,q);
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function beachPatch(geo,m){
 const mesh=new T.Mesh(geo,m);mesh.receiveShadow=true;return mesh;
}
export function createBeach395(scene,renderer,low){
 const root=new T.Group();scene.add(root);scene.background=new T.Color(0x9ed9f0);scene.fog=new T.FogExp2(0x9ed9ed,.020);
 const sky=new T.Mesh(new T.SphereGeometry(73,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{},vertexShader:'varying vec3 vSky;void main(){vSky=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 vSky;void main(){vec3 d=normalize(vSky);float h=max(0.,d.y);vec3 base=mix(vec3(.75,.91,.96),vec3(.22,.57,.82),pow(h,.7));float a=sin(d.x*18.+d.z*11.)+sin(d.z*22.-d.x*7.)*.4;float cloud=smoothstep(.64,1.04,a)*smoothstep(.04,.17,h)*(1.-smoothstep(.36,.64,h));base=mix(base,vec3(.94,.97,.99),cloud*.65);gl_FragColor=vec4(base,1.);}`}));
 sky.renderOrder=-100;root.add(sky);
 const clock={value:0};const sandMap=map393(renderer,low?256:512,low?256:512,(u,v)=>{
  const n=noise(u*14,v*14),grain=noise(u*190,v*176),ripple=Math.sin(v*138+noise(u*8,v*7)*6);
  const l=.84+.15*n+.075*(grain-.5)+.020*ripple;return [221*l,197*l,149*l]
 });
 const sandMat=new T.MeshStandardMaterial({map:sandMap,roughness:1,bumpMap:low?null:sandMap,bumpScale:.023,side:T.DoubleSide});
 // Central sandbank. The liquid plane under it extends to the visible horizon.
 const ground=beachPatch(rings(1,0,.002),sandMat);root.add(ground);
 const wet=new T.MeshStandardMaterial({color:0xb5a27f,map:sandMap,roughness:.63,side:T.DoubleSide});
 root.add(beachPatch(rings(1.035,1,-.006),wet));
 const ocean=new T.MeshStandardMaterial({color:0x248db4,roughness:.22,metalness:.12});
 ocean.onBeforeCompile=sh=>{
  sh.uniforms.beachTime395=clock;
  sh.vertexShader='varying vec3 sea395;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsea395=position;');
  sh.fragmentShader='varying vec3 sea395;uniform float beachTime395;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=sea395.xy; float wave=sin(p.x*1.25+p.y*.88+beachTime395*1.16)+sin(p.x*2.87-p.y*1.62-beachTime395*1.41);
   float glint=pow(max(0.,sin(p.x*5.0+p.y*2.3+beachTime395*1.9)*sin(p.y*4.1-p.x*.85)),5.);
   diffuseColor.rgb*=.93+.052*wave; diffuseColor.rgb+=glint*.09;`);
 };
 const sea=new T.Mesh(new T.PlaneGeometry(160,160),ocean);sea.rotation.x=-Math.PI/2;sea.position.y=-.035;root.add(sea);
 const foamMat=new T.MeshBasicMaterial({color:0xe5ffff,transparent:true,opacity:.58,depthWrite:false,side:T.DoubleSide});
 const foam=new T.Mesh(rings(1.075,1.035,-.012),foamMat);root.add(foam);
 // Foam is animated using a narrow variable-opacity strip, not a solid ring.
 foamMat.onBeforeCompile=sh=>{sh.uniforms.beachTime395=clock;sh.vertexShader='varying vec2 foam395;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfoam395=uv;');sh.fragmentShader='uniform float beachTime395;varying vec2 foam395;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat a395=sin(foam395.x*76.+sin(foam395.y*29.)+beachTime395*.86); diffuseColor.a*=smoothstep(-.8,.7,a395);');};
 const bark=map393(renderer,96,192,barkPixel),trunkMat=new T.MeshStandardMaterial({map:bark,roughness:.96});
 const leafMat=new T.MeshStandardMaterial({color:0x4c974c,roughness:.8,side:T.DoubleSide});
 const leafDark=new T.MeshStandardMaterial({color:0x2f7140,roughness:.9,side:T.DoubleSide});
 const rockMat=new T.MeshStandardMaterial({color:0x8a8e7a,roughness:1}),greenMat=new T.MeshStandardMaterial({color:0x52784b,roughness:1});
 const trunk=new T.CylinderGeometry(.82,1,1,low?6:9),frond=palmFrond(low),stone=new T.IcosahedronGeometry(1,low?1:2);
 const batches=new Map(),dummy=new T.Object3D(),up=new T.Vector3(0,1,0),hidden=new T.Matrix4().makeScale(0,0,0);
 function add(geo,mat,pos,scale,q=null,angle=0,occlude=true){
  const key=geo.uuid+mat.uuid;if(!batches.has(key))batches.set(key,{geo,mat,mats:[],occlude:[]});
  const b=batches.get(key);dummy.position.set(...pos);dummy.scale.set(...scale);if(q)dummy.quaternion.copy(q);else dummy.rotation.set(0,angle,0);dummy.updateMatrix();b.mats.push(dummy.matrix.clone());b.occlude.push(occlude);
 }
 for(let i=0;i<(low?12:19);i++){
  const a=i*2.399,rad=.72+.13*noise(i*3,6),x=Math.cos(a)*13*rad,z=Math.sin(a)*17*rad;
  if(Math.abs(x)<4.8&&Math.abs(z)<10.5)continue;
  const h=3.6+noise(i,9)*2.4,bend=.42+noise(i,2)*.8,dx=Math.cos(a+.7)*bend,dz=Math.sin(a+.7)*bend;
  let prev=new T.Vector3(x,0,z);
  for(let k=1;k<=6;k++){const p=k/6,next=new T.Vector3(x+dx*p*p,h*p,z+dz*p*p),v=next.clone().sub(prev),mid=next.clone().add(prev).multiplyScalar(.5);add(trunk,trunkMat,mid.toArray(),[.17*(1-.37*p),v.length()*1.06,.17*(1-.37*p)],new T.Quaternion().setFromUnitVectors(up,v.normalize()));prev=next;}
  for(let j=0;j<8;j++){const angle=j*TAU/8+a;dummy.rotation.set((j%2?.11:-.12),angle,(j%3-1)*.13);add(frond,j%3?leafMat:leafDark,[prev.x,h-.05,prev.z],[.82+noise(i,j)*.3,.9,1+noise(j,i)*.23],dummy.quaternion.clone());}
 }
 for(let i=0;i<(low?45:90);i++){
  const a=i*2.399,r=.76+noise(i,2)*.19,x=Math.cos(a)*13*r,z=Math.sin(a)*17*r,s=.15+noise(i*1.2,5)*.5;
  add(stone,i%3?rockMat:greenMat,[x,s*.34,z],[s*1.3,s*.7,s],null,a);
 }
 // Distant volcanic islands have low silhouettes rather than an enclosing rock wall.
 for(let i=0;i<(low?30:65);i++){const a=i*2.399,r=.73+.21*noise(i*1.3,5),x=Math.cos(a)*13*r,z=Math.sin(a)*17*r;if(Math.abs(x)<4.8&&Math.abs(z)<9.5)continue;for(let j=0;j<4;j++)add(frond,leafDark,[x,.02,z],[.13,.24,.22],null,a+j*TAU/4);}
 for(let i=0;i<9;i++){const a=i*TAU/9+.6,x=Math.cos(a)*48,z=Math.sin(a)*48,h=2.7+noise(i,8)*5;add(stone,rockMat,[x,h*.24-1,z],[7+noise(i,9)*5,h,6+noise(i,5)*4],null,a,false)}
 for(const b of batches.values()){
  b.geo.computeBoundingSphere();b.mesh=new T.InstancedMesh(b.geo,b.mat,b.mats.length);b.bounds=[];b.hidden=new Set();
  b.mats.forEach((m,i)=>{b.mesh.setMatrixAt(i,m);const bs=b.geo.boundingSphere.clone().applyMatrix4(m);b.bounds.push({center:bs.center.toArray(),radius:bs.radius})});
  b.mesh.instanceMatrix.needsUpdate=true;b.mesh.receiveShadow=true;b.mesh.castShadow=!low&&b.geo===trunk;b.mesh.computeBoundingSphere();root.add(b.mesh);
 }
 function clearSight(camera,subjects){for(const b of batches.values()){let dirty=false;for(let i=0;i<b.bounds.length;i++){if(!b.occlude[i])continue;const v=b.bounds[i],hide=subjects.some(p=>blocksSight395(camera,p,v.center,v.radius+.10));if(hide===b.hidden.has(i))continue;b.mesh.setMatrixAt(i,hide?hidden:b.mats[i]);if(hide)b.hidden.add(i);else b.hidden.delete(i);dirty=true;}if(dirty)b.mesh.instanceMatrix.needsUpdate=true;}}
 function update(dt){clock.value+=Math.max(0,Math.min(.1,dt||0));foamMat.opacity=.48+.10*Math.sin(clock.value*.8);}
 return {root,ground,waterMaterials:[ocean,wet],update,clearSight,setPhoto:async()=>{throw Error('Imagem personalizada disponível na Floresta de Viridian')},resetPhoto(){},stats:{name:'Praia tropical',kind:'beach',batches:batches.size},hasPhoto:()=>false}
}
