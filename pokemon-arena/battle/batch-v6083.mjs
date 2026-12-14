import * as T from 'three';
// One instanced draw per layer. Store offsets in world space so the camera can rotate independently.
export function effectBatch(scene,capacity,texture=null){
 const billboard=!!texture;
 const source=billboard?new T.PlaneGeometry(1,1):new T.RingGeometry(.92,1,48);
 const geometry=new T.InstancedBufferGeometry();
 geometry.setIndex(source.index);geometry.setAttribute('position',source.attributes.position);
 geometry.setAttribute('uv',source.attributes.uv);
 const attr=()=>new T.InstancedBufferAttribute(new Float32Array(capacity*4),4).setUsage(T.DynamicDrawUsage);
 const center=attr(),tint=attr(),color=new T.Color();
 geometry.setAttribute('centerSize',center);geometry.setAttribute('tintAlpha',tint);
 geometry.instanceCount=0;
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:true,
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),glow:{value:texture}},
  vertexShader:`
   #include <fog_pars_vertex>
   attribute vec4 centerSize;
   attribute vec4 tintAlpha;
   varying vec4 vTint;
   varying vec2 vUV;
   void main(){
    vTint=tintAlpha;vUV=uv;
    vec4 mvPosition=modelViewMatrix*vec4(centerSize.xyz,1.);
    ${billboard?'mvPosition.xy+=position.xy*centerSize.w;':'mvPosition+=modelViewMatrix*vec4(position.x,0.,-position.y,0.)*centerSize.w;'}
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
   }`,
  fragmentShader:`
   #include <fog_pars_fragment>
   uniform sampler2D glow;
   varying vec4 vTint;
   varying vec2 vUV;
   void main(){
    gl_FragColor=vTint${billboard?'*texture2D(glow,vUV)':''};
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
   }`
 });
 const mesh=new T.Mesh(geometry,material);
 mesh.name=billboard?'attack-glows':'ground-rings';mesh.visible=false;mesh.frustumCulled=false;scene.add(mesh);
 function write(items){
  let n=0;
  for(let i=0;i<items.length&&n<capacity;i++){
   const v=items[i],size=billboard?v.size:v.r;
   if(!(size>0&&v.alpha>0)||!Number.isFinite(v.x+v.y+v.z+size+v.alpha))continue;
   color.setHex(v.color);
   center.setXYZW(n,v.x,v.y,v.z,size);tint.setXYZW(n,color.r,color.g,color.b,Math.min(v.alpha,1));n++;
  }
  mesh.visible=n>0;geometry.instanceCount=n;
  if(n)for(const a of [center,tint]){
   a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true;
  }
 }
 return {mesh,write};
}
