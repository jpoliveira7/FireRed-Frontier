// Arena 60.8.5: surface identity by map, without external assets.
const data=[["forest",0.96,0.14,0,"earth"],["cave",0.86,0.19,0.04,"stone"],["volcano",0.88,0.21,0.03,"basalt"],["lake",0.72,0.13,0.06,"shore"],["beach",0.97,0.11,0,"sand"],["ruins",0.94,0.18,0,"masonry"],["city",0.46,0.12,0.19,"asphalt"],["snow",0.78,0.11,0.08,"snow"],["swamp",0.61,0.14,0.04,"mud"],["dojo",0.68,0.13,0.02,"wood"],["lab",0.4,0.08,0.23,"ceramic"],["desert",0.98,0.17,0,"dunes"],["castle",0.87,0.17,0.03,"flagstone"],["sky",0.55,0.09,0.16,"alloy"],["power",0.69,0.13,0.24,"grate"],["garden",0.87,0.14,0,"moss"],["crystal",0.64,0.17,0.12,"crystal"],["eclipse",0.83,0.16,0.08,"coliseum"],["astral",0.5,0.11,0.2,"astral"]];
const patterns={"earth":"float v=.55*n6085(p*1.1)+.45*n6085(p*9.);return vec2(v,0.);","stone":"float v=n6085(p*2.3);float f=abs(sin(p.x*3.1+p.y*2.2+v*5.));return vec2(.55*v+.45*smoothstep(.04,.18,f),0.);","basalt":"float v=n6085(p*1.7);float f=abs(sin(p.x*1.7+p.y*.9+v*4.));return vec2(.5*v+.5*smoothstep(.03,.16,f),0.);","shore":"float v=n6085(p*3.);float w=smoothstep(4.5,8.,abs(p.x));return vec2(.65*v+.35*(1.-w),w*.45);","sand":"float v=n6085(p*2.);float r=sin(p.y*23.+v*3.);return vec2(.5*v+.25*r+.25,0.);","masonry":"vec2 q=fract(p*.72+vec2(floor(p.y*.72)*.5,0.));float joint=smoothstep(.018,.075,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));return vec2(.65*joint+.35*n6085(p*6.),0.);","asphalt":"float v=n6085(p*13.);float wet=smoothstep(.49,.78,n6085(p*.8));return vec2(.6*v+.4*wet,wet*.65);","snow":"float v=n6085(p*2.6);float sparkle=smoothstep(.86,.99,n6085(p*25.));return vec2(.8*v+.2*sparkle,.15*sparkle);","mud":"float v=n6085(p*1.4);float wet=smoothstep(.40,.70,v);return vec2(.7*v+.3*n6085(p*7.),wet*.8);","wood":"float g=n6085(vec2(p.x*17.,p.y*.45));float seam=smoothstep(.012,.065,abs(sin(p.x*6.)));return vec2(.72*g+.28*seam,0.);","ceramic":"vec2 q=fract(p*.6);float joint=smoothstep(.015,.07,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));return vec2(.8*joint+.2*n6085(p*5.),joint*.18);","dunes":"float v=n6085(p*.75);float r=.5+.5*sin(p.y*12.+p.x*2.+v*5.);return vec2(.65*r+.35*n6085(p*18.),0.);","flagstone":"vec2 q=fract(p*.55+vec2(floor(p.y*.55)*.5,0.));float g=smoothstep(.02,.08,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));return vec2(.6*g+.4*n6085(p*4.),0.);","alloy":"float v=n6085(vec2(p.x*18.,p.y*.5));return vec2(v,.12);","grate":"float f=abs(sin(p.x*14.+p.y*14.)*sin(p.x*14.-p.y*14.));return vec2(.7*smoothstep(.08,.38,f)+.3*n6085(p*2.),.1);","moss":"float v=n6085(p*1.3);return vec2(.55*v+.45*n6085(p*11.),0.);","crystal":"float v=n6085(p*1.2);float f=abs(sin(p.x*3.-p.y*2.4+v*3.));return vec2(.6*smoothstep(.02,.17,f)+.4*v,.22*(1.-smoothstep(.02,.15,f)));","coliseum":"float r=length(p);float g=smoothstep(.018,.11,abs(sin(r*4.8)));return vec2(.65*g+.35*n6085(p*5.),0.);","astral":"float a=atan(p.y,p.x+0.0001);float r=length(p);float g=smoothstep(.025,.16,abs(sin(r*3.5+a*2.)));return vec2(.75*g+.25*n6085(p*7.),.16);"};
export function surfaceProfile6085(index){const id=Number.isInteger(index)&&index>=0&&index<data.length?index:0;const [kind,roughness,detail,metalness,pattern]=data[id];return {id,kind,roughness,detail,metalness,pattern};}
export function attachSurface6085(material,index,low=false){
 if(!material)return ()=>{};
 const p=surfaceProfile6085(index),originalRoughness=material.roughness,originalMetalness=material.metalness;
 const prior=material.onBeforeCompile,priorKey=material.customProgramCacheKey?.bind(material),key=priorKey?.()||'';
 const gain={value:1};
 if(!low){
 material.customProgramCacheKey=()=>key+'-surface6085-'+p.pattern;
 material.onBeforeCompile=function(shader,renderer){
  prior?.call(this,shader,renderer);
  shader.uniforms.uDetail6085=gain;
  shader.vertexShader='varying vec2 world6085;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nworld6085=(modelMatrix*vec4(position,1.)).xz;');
  shader.fragmentShader='varying vec2 world6085;uniform float uDetail6085;\nfloat h6085(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\nfloat n6085(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h6085(i),h6085(i+vec2(1.,0.)),f.x),mix(h6085(i+vec2(0.,1.)),h6085(i+vec2(1.,1.)),f.x),f.y);}\nvec2 detail6085(vec2 p){'+patterns[p.pattern]+'}\n'+shader.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\nvec2 d6085=detail6085(world6085);diffuseColor.rgb*=1.+(d6085.x-.5)*'+p.detail.toFixed(3)+'*uDetail6085;')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(d6085.x-.5)*.16*uDetail6085-d6085.y*.28*uDetail6085,.22,1.);');
 };
 }
 material.needsUpdate=true;
 return (adaptive=false,customPhoto=false)=>{
  gain.value=customPhoto?0:adaptive?.4:1;
  material.roughness=customPhoto?originalRoughness:p.roughness;
  material.metalness=customPhoto?originalMetalness:p.metalness;
 };
}
