import {arenaLife62} from './arena-life-v62.mjs?v=620004';
import * as T from 'three';
const presets={
 forest:['leaves',0xbad28b,0xacc9ac,.17],cave:['dust',0xbac2e8,0x4a506c,.10],
 volcano:['embers',0xff9854,0x945b49,.18],lake:['rain',0xd1efff,0x8eabbc,.14],
 beach:['spray',0xe8faff,0x9ed4e4,.12],ruins:['dust',0xe0c49c,0xabb7a5,.15],
 city:['rain',0xa3dafa,0x374568,.17],snow:['snow',0xf3faff,0xc0d9eb,.12],
 swamp:['mist',0xa4c5a5,0x597269,.21],dojo:['dust',0xf9d3a0,0x64504b,.07],
 lab:['motes',0x91f4fa,0x3c6271,.07],desert:['sand',0xebbf83,0xcda37d,.22],
 castle:['mist',0xc2acd9,0x554866,.19],sky:['cloud',0xf1f8ff,0xa9d2ec,.12],
 power:['motes',0xffdf8d,0x4e6970,.08],garden:['petals',0xffb6d1,0xb6c4ac,.14],
 crystal:['motes',0xb7e8ff,0x6979ae,.11],eclipse:['embers',0xffc28a,0x75658a,.13],astral:['motes',0xc7b5ff,0x535f9b,.10]
};
const tau=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),fract=v=>v-Math.floor(v);
export function livingProfile(kind){const [weather,color,fog,density]=presets[kind]||presets.forest;return {weather,color,fog,density,indoor:['cave','dojo','lab','power','castle','crystal','astral'].includes(kind),water:['lake','beach','swamp'].includes(kind)}}
export function particle490(weather,j,t,out={}){
 const a=j*2.399963,seed=fract(j*.618034+.23),rain=weather==='rain',snow=weather==='snow',fall=rain||snow||weather==='petals'||weather==='leaves',rise=weather==='embers'||weather==='motes',speed=rain?1.18:snow?.12:fall?.18:rise?.14:.035;
 const u=fract(seed+t*speed),wind=weather==='sand'?2.4:rain?1.0:weather==='cloud'?.6:.36;
 const x=fract(j*.381966+t*wind/25)*25-12.5,z=fract(j*.754877+.17)*28-14;
 const y=fall?7*(1-u):rise?.18+4*u:weather==='mist'?.2+seed*.8:weather==='cloud'?3.5+seed*3:.18+seed*2.8;
 const envelope=clamp(Math.min(u,1-u)*9,0,1),base=rain?.026:snow?.055:weather==='cloud'?.72:weather==='mist'?.25:weather==='sand'?.06:.045;
 out.x=x+Math.sin(a+t*.8)*(rain?.08:.36);out.y=y;out.z=z+Math.cos(a+t*.52)*.3;out.sx=base*envelope;out.sy=base*envelope*(rain?13:weather==='cloud'?.28:weather==='mist'?.34:1);out.angle=rain?-.13:a+t*.4;return out;
}
export function variant490(kind,id){const p=livingProfile(kind);let h=0;for(const c of String(id??0))h=(h*31+c.charCodeAt(0))>>>0;return p.indoor?0:h%3;}
export function createLivingWorld490(scene,kind,{low=false}={}){
 const p=livingProfile(kind),weather=p.weather,ambientCount=weather==='rain'?72:weather==='snow'?60:weather==='cloud'?16:48;
 const geo=new T.PlaneGeometry(1,1),canvas=document.createElement('canvas');canvas.width=canvas.height=32;const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(16,16,1,16,16,15);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.42,'rgba(255,255,255,.72)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,32,32);const tex=new T.CanvasTexture(canvas);
 const soft=['mist','cloud','snow','dust','sand','spray'].includes(weather);
 const mat=new T.MeshBasicMaterial({color:p.color,map:tex,transparent:true,opacity:weather==='rain'?.52:weather==='mist'||weather==='cloud'?.18:.68,depthWrite:false,side:T.DoubleSide});
 const particles=new T.InstancedMesh(geo,mat,ambientCount);particles.frustumCulled=false;particles.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(particles);
 const dummy=new T.Object3D(),particleScratch={},ringGeo=new T.RingGeometry(.72,1,32);
 const pool=Array.from({length:p.water?6:p.indoor?2:4},()=>{const ring=new T.Mesh(ringGeo,new T.MeshBasicMaterial({color:p.color,transparent:true,depthWrite:false,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.visible=false;scene.add(ring);return {ring,age:10,life:1,x:0,z:0,power:1};});
 const seen=new WeakSet(),baseSky=scene.background?.isColor?scene.background.clone():null,baseFog=scene.fog?.color?.clone(),fogNear=scene.fog?.near,fogFar=scene.fog?.far,weatherFog=new T.Color(p.fog),dusk=new T.Color(0xd3a18a),night=new T.Color(0x7794bc);
 const climateSeed=Math.floor(Math.random()*3);let time=0,current=0,lastDuel=null,slot=0,disposed=false,particleClock=0,lastParticleCount=-1,particlesWereVisible=false;
 function step({dt=0,cam,qualityLow=false,quiet=false,cut=false,duelId=0,effects,depthFog=0}={}){
  if(disposed)return {key:1,fill:1,rim:1};dt=clamp(Number.isFinite(dt)?dt:0,0,.08);time+=quiet||cut?0:dt;
  const variant=variant490(kind,Number(duelId||0)+climateSeed),target=variant===1?.43:variant===2?.55:0;
  if(lastDuel!==duelId){if(lastDuel===null)current=target;lastDuel=duelId;for(const q of pool){q.age=10;q.ring.visible=false;}}
  current+=(target-current)*Math.min(1,dt*1.1);
  if(baseSky)scene.background.copy(baseSky).lerp(variant===1?dusk:night,current*.65);
  if(baseFog&&scene.fog){scene.fog.color.copy(baseFog).lerp(weatherFog,p.density).lerp(variant===1?dusk:night,current*.37);if(scene.fog.isFog){const d=clamp(Number.isFinite(depthFog)?depthFog:0,0,.2);scene.fog.near=fogNear*(1-p.density*.18)*(1-d*.25);scene.fog.far=fogFar*(1-p.density*.20)*(1-d*.55);}}
  particles.visible=!quiet&&!cut;particles.count=qualityLow||low?Math.min(ambientCount,20):ambientCount;
  particleClock+=dt;const refreshParticles=particles.visible&&(!particlesWereVisible||lastParticleCount!==particles.count||!qualityLow&&!low||particleClock>=1/30||dt===0);particlesWereVisible=particles.visible;if(refreshParticles){particleClock=0;lastParticleCount=particles.count;for(let j=0;j<particles.count;j++){const v=particle490(weather,j,time,particleScratch);dummy.position.set(v.x,v.y,v.z);if(cam)dummy.quaternion.copy(cam.quaternion);else dummy.rotation.set(0,0,0);dummy.rotateZ(soft?0:v.angle);dummy.scale.set(v.sx,v.sy,1);dummy.updateMatrix();particles.setMatrixAt(j,dummy.matrix);}particles.instanceMatrix.needsUpdate=true;}
  if(!quiet&&!cut&&dt>0&&pool.length)for(const f of effects?.fx||[]){if(!f||typeof f!=='object'||!f.actual||f.blocked||f.t>.26||!Number.isFinite(f.x)||!Number.isFinite(f.z)||seen.has(f))continue;seen.add(f);const q=pool[slot++%pool.length];q.age=0;q.life=p.water?1.15:1.55;q.x=f.x;q.z=f.z;q.power=(f.kind==='super'?1.5:.85)*(p.water?1:.72);q.ring.position.set(q.x,.043,q.z);q.ring.material.color.setHex(p.water?0xbfeeff:weather==='snow'?0xe6f7ff:p.color);}
  for(const q of pool){q.age+=dt;const u=q.age/q.life,visible=!quiet&&!cut&&u<1;q.ring.visible=visible&&u<.68;if(q.ring.visible){q.ring.scale.setScalar(q.power*(.22+1.55*u));q.ring.material.opacity=(p.water?.36:.16)*(1-u/.68);}}
  const light=arenaLife62(kind,time);return {key:(1-current*.26)*(quiet||cut?1:light.key),fill:(1-current*.16)*(quiet||cut?1:light.fill),rim:1+current*.10};
 }
 function dispose(){if(disposed)return;disposed=true;scene.remove(particles);particles.dispose();geo.dispose();mat.dispose();tex.dispose();for(const q of pool){scene.remove(q.ring);q.ring.material.dispose();}ringGeo.dispose();}
 return {step,dispose,profile:p};
}
