import {effectBatch} from './batch-v6083.mjs';
import * as T from 'three';
import {sampleEffects} from './effects-v36.mjs?v=620003';
export function createBattleEffects(scene,low=false){
 const quiet48=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");const cap=low?70:150,lineCap=low?180:420,canvas=document.createElement('canvas');canvas.width=64;canvas.height=64;const c=canvas.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(255,255,255,.95)');g.addColorStop(.34,'rgba(255,255,255,.48)');g.addColorStop(.72,'rgba(255,255,255,.10)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64);const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const sprites=effectBatch(scene,cap,tex);
 const geo=new T.BufferGeometry(),pos=new Float32Array(lineCap*6),colors=new Float32Array(lineCap*6);geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage));geo.setDrawRange(0,0);const lineObj=new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending}));lineObj.frustumCulled=false;scene.add(lineObj);
 const rings=effectBatch(scene,8);
 const lights=Array.from({length:2},()=>{const l=new T.PointLight(0xffcc66,0,5,2);scene.add(l);return l;});const color=new T.Color();let previousLines=0;
 function draw(state,adaptiveLow=false){const effectiveLow=low||adaptiveLow;const out=sampleEffects(quiet48?.matches?{...state,reduceMotion:true}:state,effectiveLow);sprites.write(out.sprites);rings.write(out.rings);
 lineObj.visible=out.lines.length>0;
 for(let i=0;i<out.lines.length;i++){const l=out.lines[i],k=i*6;pos.set(l.a,k);pos.set(l.b,k+3);color.setHex(l.color).multiplyScalar(l.alpha);colors[k]=colors[k+3]=color.r;colors[k+1]=colors[k+4]=color.g;colors[k+2]=colors[k+5]=color.b;}if(previousLines!==out.lines.length)geo.setDrawRange(0,out.lines.length*2);previousLines=out.lines.length;if(out.lines.length){for(const a of [geo.attributes.position,geo.attributes.color]){if(typeof a.clearUpdateRanges==='function'&&typeof a.addUpdateRange==='function'){a.clearUpdateRanges();a.addUpdateRange(0,out.lines.length*6)}a.needsUpdate=true;}}
 lights.forEach((l,i)=>{const v=out.lights[i];l.intensity=v?Math.min(effectiveLow?4:10,v.intensity):0;if(v){l.position.set(v.x,v.y,v.z);l.color.setHex(v.color);}});
 }
 return {draw};
}