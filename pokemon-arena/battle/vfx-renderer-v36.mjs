import * as T from 'three';
import {sampleEffects} from './effects-v36.mjs?v=334000';
export function createBattleEffects(scene,low=false){
 const cap=low?70:150,lineCap=low?180:420,canvas=document.createElement('canvas');canvas.width=64;canvas.height=64;const c=canvas.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(255,255,255,.95)');g.addColorStop(.34,'rgba(255,255,255,.48)');g.addColorStop(.72,'rgba(255,255,255,.10)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64);const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const sprites=Array.from({length:cap},()=>{const m=new T.SpriteMaterial({map:tex,color:0xffffff,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});const o=new T.Sprite(m);o.visible=false;scene.add(o);return o;});
 const geo=new T.BufferGeometry(),pos=new Float32Array(lineCap*6),colors=new Float32Array(lineCap*6);geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage));geo.setDrawRange(0,0);const lineObj=new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending}));lineObj.frustumCulled=false;scene.add(lineObj);
 const ringGeo=new T.RingGeometry(.92,1,48),rings=Array.from({length:8},()=>{const o=new T.Mesh(ringGeo,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));o.rotation.x=-Math.PI/2;o.visible=false;scene.add(o);return o;});
 const lights=Array.from({length:2},()=>{const l=new T.PointLight(0xffcc66,0,5,2);scene.add(l);return l;});const color=new T.Color();
 function draw(state){const out=sampleEffects(state,low);for(let i=0;i<sprites.length;i++){const o=sprites[i],v=out.sprites[i];o.visible=!!v;if(v){o.position.set(v.x,v.y,v.z);o.scale.setScalar(v.size);o.material.color.setHex(v.color);o.material.opacity=v.alpha;}}
 for(let i=0;i<out.lines.length;i++){const l=out.lines[i],k=i*6;pos.set(l.a,k);pos.set(l.b,k+3);color.setHex(l.color).multiplyScalar(l.alpha);colors.set([color.r,color.g,color.b,color.r,color.g,color.b],k);}geo.setDrawRange(0,out.lines.length*2);geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true;
 for(let i=0;i<rings.length;i++){const o=rings[i],v=out.rings[i];o.visible=!!v;if(v){o.position.set(v.x,v.y,v.z);o.scale.setScalar(v.r);o.material.color.setHex(v.color);o.material.opacity=v.alpha;}}
 lights.forEach((l,i)=>{const v=out.lights[i];l.intensity=v?Math.min(low?4:10,v.intensity):0;if(v){l.position.set(v.x,v.y,v.z);l.color.setHex(v.color);}});
 }
 return {draw};
}