import * as T from 'three';
import {lightingProfile6087} from './lighting-v6087.mjs?v=608007';
import {depthProfile6087} from './depth-v6087.mjs?v=608007b';
const profiles=[
['forest',0x9fbd9e,0x546a45,.18],['cave',0x757fa9,0x33394d,.25],['volcano',0xd88b61,0x593b35,.27],
['lake',0xaad7e7,0x427486,.43],['beach',0x9fd6f1,0x8caa9b,.48],['ruins',0xc4bc99,0x706d57,.22],
['city',0x667fbf,0x28364c,.50],['snow',0xc5e4fa,0x788d9f,.33],['swamp',0x95b6a1,0x3e5a49,.30],
['dojo',0xd8b18a,0x75563b,.22],['lab',0x9cd6e4,0x465b73,.48],['desert',0xf3c08e,0xa27b58,.19],
['castle',0x8d82b0,0x463b55,.27],['sky',0xa9d7f6,0x859cb7,.44],['power',0xbab9a0,0x515b5c,.40],
['garden',0xd0e6b8,0x6a8454,.24],['crystal',0x9cdbef,0x46567e,.55],['eclipse',0xd49d9e,0x5e4059,.34],
['astral',0x8b9bdf,0x394765,.49]];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
export function reflectionProfile6087(index){
 const id=Number.isInteger(index)&&index>=0&&index<profiles.length?index:0;
 const [kind,sky,ground,strength]=profiles[id];return {id,kind,sky,ground,strength};
}
// Small, deterministic environment probe. Procedural sky and horizon, not a screen-space mirror.
export function reflectionProbe6087(index,width=128,height=64){
 const p=reflectionProfile6087(index),l=lightingProfile6087(p.id),d=depthProfile6087(p.id);
 const w=Math.round(clamp(width,16,256)),h=Math.round(clamp(height,8,128)),pixels=new Uint8Array(w*h*4);
 const sky=new T.Color(p.sky),ground=new T.Color(p.ground),horizon=new T.Color(d.color),sun=new T.Color(l.skyFill);
 const direction=new T.Vector3(...l.sun).normalize(),c=new T.Color();
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const theta=(y+.5)/h*Math.PI,phi=(x+.5)/w*Math.PI*2;
  const vy=Math.cos(theta),r=Math.sin(theta),vx=Math.cos(phi)*r,vz=Math.sin(phi)*r;
  const dot=Math.max(0,vx*direction.x+vy*direction.y+vz*direction.z),glow=Math.pow(dot,42)*.68+Math.pow(dot,8)*.16;
  c.copy(horizon).lerp(vy>=0?sky:ground,Math.pow(Math.abs(vy),.65));
  c.lerp(sun,clamp(glow));c.multiplyScalar(.72+.18*Math.abs(vy));c.convertLinearToSRGB();
  const i=(y*w+x)*4;pixels[i]=Math.round(clamp(c.r)*255);pixels[i+1]=Math.round(clamp(c.g)*255);pixels[i+2]=Math.round(clamp(c.b)*255);pixels[i+3]=255;
 }
 const texture=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.UnsignedByteType);texture.colorSpace=T.SRGBColorSpace;
 texture.mapping=T.EquirectangularReflectionMapping;texture.flipY=true;texture.minFilter=T.LinearFilter;texture.magFilter=T.LinearFilter;texture.needsUpdate=true;
 return texture;
}
export function attachReflections6087(index,{ground,water=[],roots=[],low=false}={}){
 const p=reflectionProfile6087(index),entries=new Map(),texture=low?null:reflectionProbe6087(p.id);
 const add=(m,role)=>{
  if(!texture||!m?.isMeshStandardMaterial||entries.has(m))return;
  const base=m.envMapIntensity,previous=m.envMap,weight=role==='water'?1.25:role==='crystal'?1.15:role==='metal'?.9:.55;
  entries.set(m,{base,previous,weight,role});m.envMap=texture;m.envMapIntensity=p.strength*weight;m.needsUpdate=true;
 };
 if(ground)add(ground.material,'ground');for(const m of water)add(m,'water');
 for(const root of roots)root?.traverse(o=>{if(!o.isMesh)return;for(const m of (Array.isArray(o.material)?o.material:[o.material])){
  if(!m?.isMeshStandardMaterial)continue;
  if(p.kind==='crystal'&&m.emissiveIntensity>.1&&m.emissive?.getHex()!==0)add(m,'crystal');
  else if(m.metalness>=.12||(['lab','city','power','sky','astral'].includes(p.kind)&&m.roughness<.65))add(m,'metal');
 }});
 let disposed=false;
 function step({adaptive=false,customPhoto=false}={}){
  if(disposed)return;for(const [m,e] of entries)m.envMapIntensity=customPhoto?0:p.strength*e.weight*(adaptive?.5:1);
 }
 function dispose(){if(disposed)return;disposed=true;for(const [m,e] of entries){m.envMap=e.previous;m.envMapIntensity=e.base;m.needsUpdate=true;}entries.clear();texture?.dispose();}
 return {step,dispose,profile:p,stats:{materials:entries.size,probe:!!texture},texture};
}
