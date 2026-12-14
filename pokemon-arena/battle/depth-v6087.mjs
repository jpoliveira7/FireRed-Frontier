import * as T from 'three';
const profiles=[["forest",13886903,0.11,0.08,0.12],["cave",9541567,0.08,0.1,0.1],["volcano",14784367,0.15,0.13,0.06],["lake",13691117,0.1,0.1,0.09],["beach",14938600,0.06,0.05,0.07],["ruins",14076329,0.1,0.09,0.11],["city",8887248,0.09,0.1,0.08],["snow",14544895,0.14,0.12,0.08],["swamp",10400924,0.2,0.18,0.04],["dojo",15059614,0.05,0.04,0.05],["lab",12117737,0.05,0.05,0.06],["desert",15384728,0.16,0.14,0.11],["castle",11706573,0.17,0.15,0.08],["sky",14477817,0.11,0.12,0.1],["power",13029820,0.07,0.07,0.06],["garden",14806220,0.09,0.08,0.1],["crystal",10411241,0.13,0.11,0.12],["eclipse",13473708,0.14,0.12,0.1],["astral",10266853,0.13,0.11,0.09]];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
export function depthProfile6087(index){
 const id=Number.isInteger(index)&&index>=0&&index<profiles.length?index:0;
 const [kind,color,haze,fog,ray]=profiles[id];return {id,kind,color,haze,fog,ray};
}
export function contactShadow6087(lift,extent,sun,low=false){
 const h=clamp(lift,0,4),w=clamp(extent,.12,10),y=Math.max(1,Math.abs(sun?.[1]||10)),dx=clamp(-(sun?.[0]||0)/y,-1,1),dz=clamp(-(sun?.[2]||0)/y,-1,1);
 const spread=clamp(h/1.4),stretch=1+.22*Math.hypot(dx,dz),offset=Math.min(w*.24,h*.28);
 return {width:w*(1.20+.62*spread)*stretch,depth:w*(1.03+.52*spread),offsetX:dx*offset,offsetZ:dz*offset,angle:Math.atan2(-dz,dx),opacity:(low?.46:.34)*(1-spread*.70)};
}
// Soft procedural light shafts and low ground haze; no extra lights or render passes.
export function createDepth6087(scene,index,low=false){
 const p=depthProfile6087(index),root=new T.Group();root.name='depth-6087-'+p.kind;scene.add(root);
 const fog=scene.fog,baseDensity=fog?.isFogExp2?fog.density:null;
 const uniforms={uTime:{value:0},uOpacity:{value:0},uColor:{value:new T.Color(p.color)},uKind:{value:0}};
 const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:'varying vec2 vUv6087;void main(){vUv6087=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 vUv6087;uniform float uTime,uOpacity,uKind;uniform vec3 uColor;void main(){vec2 uv=vUv6087;float x=abs(uv.x-.5)*2.;float y=abs(uv.y-.5)*2.;float soft=pow(max(0.,1.-x*x),2.)*pow(max(0.,1.-y*y),2.);float wave=.78+.22*sin(uv.x*11.+uv.y*5.+uTime*.36);float shaft=pow(max(0.,1.-abs(uv.x-.5)*2.),3.)*sin(uv.y*3.14159265);float a=mix(soft*wave,shaft,uKind)*uOpacity;gl_FragColor=vec4(uColor,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 material.forceSinglePass=true;
 const rayMat=material.clone();rayMat.uniforms.uKind.value=1;
 const plane=new T.PlaneGeometry(1,1),haze=[],rays=[];
 if(!low){
  for(const s of [-1,1])for(let i=0;i<2;i++){
   const m=new T.Mesh(plane,material);m.position.set(s*(9.6+i*3),.65+i*.18,s*(i?12:-12));m.scale.set(6.5,1.7+i*.5,1);m.renderOrder=2;root.add(m);haze.push({m,x:m.position.x,z:m.position.z,phase:i+s});
  }
  for(const s of [-1,1]){
   const m=new T.Mesh(plane,rayMat);m.position.set(s*12,4.2,s*13);m.scale.set(2.8,9,1);m.renderOrder=2;root.add(m);rays.push(m);
  }
 }
 let time=0,disposed=false,lastFog=null,lastNear=0,lastFar=0;
 function step({dt=0,cam,quiet=false,cut=false,adaptive=false,customPhoto=false}={}){
  if(disposed)return;
  const disabled=quiet||cut||customPhoto,step=clamp(dt,0,.1);if(!disabled)time+=step;
  root.visible=!disabled&&!adaptive&&!low;
  if(fog?.isFogExp2&&baseDensity!==null){fog.density=baseDensity*(customPhoto?1:1+p.fog*.45);}
  else if(fog?.isFog){
   // Living world owns its fog values each frame. Avoid multiplying our own last result.
   if(lastFog!==fog||fog.near!==lastNear||fog.far!==lastFar){lastNear=fog.near;lastFar=fog.far;lastFog=fog;}
   // Linear fog remains under climate ownership: haze supplies added depth instead.
  }
  if(!root.visible)return;
  material.uniforms.uTime.value=time;material.uniforms.uOpacity.value=p.haze;
  rayMat.uniforms.uTime.value=time;rayMat.uniforms.uOpacity.value=p.ray;
  for(const {m,x,z,phase} of haze){m.position.x=x+Math.sin(time*.15+phase)*.55;m.position.z=z+Math.cos(time*.12+phase)*.35;if(cam)m.quaternion.copy(cam.quaternion);}
  for(let i=0;i<rays.length;i++){const m=rays[i];if(cam)m.quaternion.copy(cam.quaternion);m.rotateZ(i===0?-.24:.24);}
 }
 function dispose(){if(disposed)return;disposed=true;scene.remove(root);plane.dispose();material.dispose();rayMat.dispose();if(fog?.isFogExp2&&baseDensity!==null)fog.density=baseDensity;}
 return {root,step,dispose,profile:p,stats:{haze:haze.length,rays:rays.length}};
}
