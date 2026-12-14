import * as T from 'three';
const patterns={
forest:`float a=sin(p.x*1.6+sin(p.y*1.8+t*.36)+t*.19)+cos(p.y*2.7+sin(p.x*2.4)-t*.23);
float b=sin(p.x*5.7+p.y*3.1+t*.48)*cos(p.y*4.8-p.x*2.3+t*.31);
float sun=smoothstep(.04,1.15,a+.68*b);
return mix(vec3(.82,.89,.86),vec3(1.19,1.12,.97),sun);`,
lake:`float wave=sin(p.x*4.+sin(p.y*2.+t)+t*.8)+cos(p.y*4.+sin(p.x*3.-t*.6));
float glint=1.-smoothstep(.0,.32,abs(wave));return vec3(.91,.97,1.)+vec3(.09,.18,.21)*glint;`,
volcano:`float seam=abs(sin(p.x*.8+sin(p.y*1.16)+.28*sin(p.x*4.+p.y*2.)));
float pulse=.65+.35*sin(t*1.6+p.y);return vec3(1.,.96,.92)+vec3(.62,.094,.01)*pulse*(1.-smoothstep(.01,.1,seam));`,
snow:`float ice=sin(p.x*3.+sin(p.y*4.))*cos(p.y*1.4+t*.24);return vec3(.9,.96,1.)+vec3(.18,.16,.12)*smoothstep(.7,.99,ice);`,
city:`float lane=sin(p.x*1.8+t*.52)*cos(p.y*.78-t*.25);return vec3(.96,.96,1.)+mix(vec3(.22,.01,.14),vec3(.01,.2,.29),lane*.5+.5)*abs(lane);`,
desert:`float d=sin(p.x*11.+sin(p.y*1.7)+sin(p.x*2.+p.y*.9)+t*.13);return vec3(1.,.99,.97)+vec3(.08,.069,.056)*d;`,
cave:`float pool=sin(p.x*.93+p.y*.4+t*.21)*cos(p.y*1.17-t*.14);return vec3(.91,.93,.97)+vec3(.14,.16,.22)*smoothstep(.02,.94,pool);`
};
const groups={garden:'forest',ruins:'forest',swamp:'lake',sky:'snow',power:'city',lab:'city',castle:'cave',dojo:'cave'};
export function terrain6081(material,kind,low){
 const family=groups[kind]||kind,body=patterns[family];
 if(low||!body||!material)return ()=>{};
 const clock={value:0},gain={value:1},heat={value:new T.Vector4()};
 material.customProgramCacheKey=()=> 'terrain6081-'+family;
 material.onBeforeCompile=shader=>{
  shader.uniforms.uHeat6084=heat;shader.uniforms.uStageClock=clock;shader.uniforms.uStageGain=gain;
  shader.vertexShader='varying vec2 world6081;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nworld6081=(modelMatrix*vec4(position,1.)).xz;');
  shader.fragmentShader='uniform vec4 uHeat6084; varying vec2 world6081;uniform float uStageClock,uStageGain;\nvec3 surface6081(vec2 p,float t){'+body+'}\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #ifdef USE_MAP
    vec2 sampleUV=vMapUv;
    if(uHeat6084.w>0.){
     vec2 offset=world6081-uHeat6084.xy;
     float strength=(1.-smoothstep(.0,1.45,length(offset)))*uHeat6084.w;
     sampleUV+=vec2(sin(offset.y*21.+uHeat6084.z*26.),cos(offset.x*19.-uHeat6084.z*18.))*.0018*strength;
    }
    diffuseColor*=texture2D(map,sampleUV);
   #endif
  `).replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(1.),surface6081(world6081,uStageClock),uStageGain);');
 };
 return (dt,quiet,adaptive,hit)=>{
  if(!quiet&&!adaptive&&hit?.type==='fire')heat.value.set(hit.x,hit.z,hit.t,1-hit.t/.85);
  else heat.value.w=0;
  if(!quiet&&Number.isFinite(dt))clock.value+=Math.max(0,Math.min(.08,dt));
  gain.value=adaptive?.44:1;
 };
}
