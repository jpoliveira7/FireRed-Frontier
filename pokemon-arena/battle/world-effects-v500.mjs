import * as T from 'three';
export function impactRadius(kind){return kind==='super'?3.2:kind==='heavy'?2.4:1.75}
export function breakDamage(kind){return kind==='super'?3:kind==='heavy'?2:1}
export function contactProp(x,z,p,kind){return Number.isFinite(x)&&Number.isFinite(z)&&Math.hypot(x-p.x,z-p.z)<=impactRadius(kind)}
const theme={forest:[0x786a4e,0xffe6a3],cave:[0x7d89a7,0xa2c8ff],volcano:[0x65504a,0xff9a52],lake:[0x7a968c,0xa5efff],beach:[0xd0b27d,0xffe7ac],ruins:[0x9a9380,0xffda9a],city:[0x546880,0x71dfff],snow:[0x9eabbc,0xd4f7ff],swamp:[0x637b56,0xc0e2a2],dojo:[0x997552,0xffd2a2],lab:[0x577987,0x83ffeb],desert:[0xb58a61,0xffdb9c],castle:[0x736780,0xd1a6ff],sky:[0xa0a8b8,0xffe9ad],power:[0x68747b,0xffdc7d],garden:[0x8c9c71,0xffbbd6]};
export function createWorld500(scene,kind,index,low=false){
 const [rock,light]=theme[kind]||theme.forest,group=new T.Group();scene.add(group);
 const stoneGeo=new T.IcosahedronGeometry(1,0),box=new T.BoxGeometry(1,1,1),shardGeo=new T.OctahedronGeometry(1,0);
 const stoneMat=new T.MeshStandardMaterial({color:rock,roughness:.88}),glowMat=new T.MeshStandardMaterial({color:light,emissive:light,emissiveIntensity:.23,roughness:.65});
 const props=[];const solid=['dojo','city','lab','power','ruins','castle','sky'].includes(kind);
 for(let i=0;i<8;i++){const x=i%2?-4.12:4.12,z=-4+Math.floor(i/2)*3.65,root=new T.Group(),mesh=new T.Mesh(solid?box:stoneGeo,stoneMat);root.position.set(x,0,z);mesh.position.y=.27;mesh.scale.set(.44,.55,.44);mesh.rotation.y=i*.91;root.add(mesh);if(['cave','snow','lab','power'].includes(kind)){const crystal=new T.Mesh(shardGeo,glowMat);crystal.position.set(.13,.5,0);crystal.scale.set(.17,.35,.17);root.add(crystal)}group.add(root);props.push({x,z,root,hp:2});}
 // The special arenas have distinct landmarks, behind the playable lane.
 if(index>=16){for(let i=0;i<7;i++){const a=Math.PI*(.12+i*.126),x=Math.cos(a)*10,z=-7-Math.sin(a)*8;const mesh=new T.Mesh(index===16?shardGeo:index===17?box:stoneGeo,i%2?stoneMat:glowMat);mesh.position.set(x,1.3+(i%3)*.65,z);mesh.scale.set(index===17?.6:1.05,2.1+(i%3)*.65,.85);mesh.rotation.y=i*.67;group.add(mesh)}}
 const debris=new T.InstancedMesh(shardGeo,stoneMat,48),dummy=new T.Object3D();debris.count=0;debris.frustumCulled=false;debris.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(debris);
 const rubble=[];let seen=new WeakSet(),last=null,time=0;
 const shaftGeo=new T.ConeGeometry(1,1,16,1,true),shaftMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{tint:{value:new T.Color(light)},opacity:{value:.055}},vertexShader:'varying vec2 vUV; void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying vec2 vUV; uniform vec3 tint; uniform float opacity; void main(){float a=sin(3.14159265*vUV.y)*opacity;gl_FragColor=vec4(tint,a);}'});
 const beams=[];if(!low){for(let j=0;j<3;j++){const m=new T.Mesh(shaftGeo,shaftMat);m.position.set((j-1)*4.1,3.8,-7.2-j%2*2);m.scale.set(1.7,7.6,1.7);m.rotation.z=.12*(j-1);m.renderOrder=2;group.add(m);beams.push(m)}}
 function reset(){seen=new WeakSet();rubble.length=0;debris.count=0;for(const p of props){p.hp=2;p.root.visible=true;p.root.rotation.z=0;}}
 function step({duelId=0,dt=0,effects,qualityLow=false,quiet=false,cut=false}={}){
  if(last!==duelId){last=duelId;reset()}dt=Math.max(0,Math.min(.08,Number.isFinite(dt)?dt:0));if(!cut)time+=dt;
  const beamsVisible=!qualityLow&&!quiet&&!cut;for(const m of beams)m.visible=beamsVisible;if(beamsVisible&&beams.length)shaftMat.uniforms.opacity.value=(['forest','garden','ruins','castle'].includes(kind)?.051:['city','lab','power'].includes(kind)?.025:.036)+.006*Math.sin(time*.6);
  if(!cut&&dt>0)for(const e of effects?.fx||[]){if(!e||typeof e!=='object'||!e.actual||e.blocked||e.t>.26||seen.has(e)||!Number.isFinite(e.x)||!Number.isFinite(e.z))continue;seen.add(e);for(const p of props){if(p.hp<=0||!contactProp(e.x,e.z,p,e.kind))continue;p.hp-=breakDamage(e.kind);if(p.hp>0){p.root.rotation.z=.16*(p.x>0?1:-1);continue}p.root.visible=false;const n=low||qualityLow||quiet?3:6;for(let i=0;i<n;i++){if(rubble.length>=48)rubble.shift();const a=i*2.399963+p.z;rubble.push({x:p.x,z:p.z,y:.35,vx:Math.cos(a)*1.25,vz:Math.sin(a)*1.25,vy:1.1+(i%3)*.35,age:0,size:.09+i%3*.045,a})}}}
  if(!cut)for(const r of rubble){r.age+=dt;if(r.y>.08||r.vy>0){r.x+=r.vx*dt;r.z+=r.vz*dt;r.y=Math.max(.08,r.y+r.vy*dt);r.vy-=5.8*dt;}}
  for(let i=rubble.length-1;i>=0;i--)if(rubble[i].age>9)rubble.splice(i,1);
  debris.count=cut?0:rubble.length;for(let i=0;i<debris.count;i++){const r=rubble[i],s=r.size*Math.min(1,9-r.age);dummy.position.set(r.x,r.y,r.z);dummy.rotation.set(r.a+r.age,r.a,r.a*.5);dummy.scale.setScalar(Math.max(.001,s));dummy.updateMatrix();debris.setMatrixAt(i,dummy.matrix)}if(debris.count)debris.instanceMatrix.needsUpdate=true;
 }
 function dispose(){scene.remove(group);debris.dispose();for(const g of [stoneGeo,box,shardGeo,shaftGeo])g.dispose();for(const m of [stoneMat,glowMat,shaftMat])m.dispose();}
 return {step,dispose};
}
