import {createImpactMesh,forceScale} from './impact-v6084.mjs';
import {createTrails} from './ribbons-v6082.mjs';
import * as T from 'three';
import {flightHeight} from './trajectory-v427.mjs?v=427000';
const hues={fire:0xff5414,water:0x26bfff,electric:0xffda28,grass:0x8edf47,ice:0x87edff,rock:0xb28a59,ground:0xcb7a40,fighting:0xff7842,psychic:0xff60ae,ghost:0x996afa,steel:0xbacee1,dragon:0x687aff,poison:0xc059ff,bug:0xc6de40,fairy:0xff9adb,normal:0xffebcc,dark:0x9752ce,flying:0x91deff};
const tau=2*Math.PI;
export function createElementStage(scene){
 const pieces=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({transparent:true,opacity:.83,depthWrite:false}),128);
 pieces.frustumCulled=false;pieces.count=0;scene.add(pieces);
 const obj=new T.Object3D(),color=new T.Color(),hot=new T.Color(0xffed91);
 const lamp=new T.PointLight(0xff7020,0,3.8,2);scene.add(lamp);
 const plane=new T.PlaneGeometry(2,2);
 const marks=Array.from({length:4},()=>{
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,
   uniforms:{tint:{value:new T.Color()},fade:{value:0},heat:{value:0},family:{value:0},progress:{value:0}},
   vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 p;uniform vec3 tint;uniform float fade,heat,family,progress;
   void main(){
    float d=length(p)+.045*sin(p.x*19.+p.y*9.)+.03*cos(p.y*25.);
    float edge=1.-smoothstep(.48,.97,d);
    float vein=pow(max(0.,sin(d*18.+sin(13.*p.x))),5.);
    vec3 shade=mix(vec3(.028,.016,.012),tint,.1+heat*(.22+.68*vein));
    float radius=length(p);
    if(family==5.){
     float grain=sin(p.x*24.+sin(p.y*18.))*cos(p.y*27.+p.x*8.);
     float ember=smoothstep(.57,.91,grain+.24*sin(p.y*50.));
     float rim=1.-smoothstep(.0,.08,abs(d+.08*grain-.58));
     shade=vec3(.029,.013,.008)+tint*heat*(ember+rim*.78);
     edge=(1.-smoothstep(.54,.91,d+.09*grain))*(.84+.16*grain);
    }else if(family==1.){
     float ripple=pow(.5+.5*cos(radius*28.-progress*23.),6.);
     shade=mix(vec3(.04,.14,.21),tint,.35+.65*ripple);
     edge=(1.-smoothstep(.72,.99,radius))*(.32+.68*ripple);
    }else if(family==2.){
     float angle=atan(p.y,p.x+.00001);
     float facet=abs(sin(angle*3.))*radius;
     float branch=1.-smoothstep(.014,.055,facet);
     shade=mix(tint,vec3(.84,.97,1.),branch);
     edge*=.32+.68*max(branch,vein);
    }else if(family==3.){
     float bolt=abs(sin(atan(p.y,p.x+.00001)*3.+sin(radius*19.)*.32+sin(radius*43.)*.12));
     float crack=1.-smoothstep(.018,.083,bolt*radius);
     shade=mix(vec3(.035,.024,.016),tint,crack*(.24+.76*heat));
     edge*=.22+.78*crack;
    }else if(family==4.){
     shade=mix(tint,vec3(.89,.82,1.),vein*.44);
     edge*=.25+.75*vein;
    }
    gl_FragColor=vec4(shade,edge*fade);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});
  const mesh=new T.Mesh(plane,material);mesh.rotation.x=-Math.PI/2;mesh.visible=false;scene.add(mesh);
  return {mesh,u:material.uniforms,age:10};
 });
 const trails=createTrails(scene),burst=createImpactMesh(scene);
 let duel,seen=new WeakSet(),cursor=0;
 function piece(x,y,z,w,h,depth,angle,lean,tint,glow=0){
  if(pieces.count>=128||!Number.isFinite(x+y+z+w+h+depth+angle+lean))return;
  obj.position.set(x,y,z);obj.rotation.set(lean,angle,0,'YXZ');obj.scale.set(w,h,depth);obj.updateMatrix();
  pieces.setMatrixAt(pieces.count,obj.matrix);pieces.setColorAt(pieces.count++,color.setHex(tint).lerp(hot,glow));
 }
 function draw(s,low,id,dt,hidden=false){
  pieces.count=0;pieces.visible=false;lamp.intensity=0;trails.mesh.visible=false;burst.mesh.visible=false;
  if(id!==duel||hidden||!s||s.sequence||s.reduceMotion){
   duel=id;seen=new WeakSet();for(const m of marks){m.age=10;m.mesh.visible=false}
   if(hidden||!s||s.sequence||s.reduceMotion)return;
  }
  const {active:a,player:b,enemy:e,time:t=0,playerHeight:H=1,enemyHeight:E=1}=s;
  const heading=Math.atan2(e.x-b.x,e.z-b.z),dx=Math.sin(heading),dz=Math.cos(heading);
  const fire=a?.type==='fire'&&a.kind==='super'&&!a.hit&&(a.name==='Roda de Fogo'||a.species===58&&a.signature==='spiral');
  const shot=s.projectiles?.find(p=>!p.dead&&p.kind==='super');
  if(shot)trails.draw(s,shot,hues[shot.type||a?.type]??hues.normal,low);
  if(fire&&(!a.launched||shot)){
   const center=shot||b,r=Math.max(.31,Math.min(1.25,H*.58))*(shot?1:.45+.55*Math.min(1,a.t/(a.dur*.4)));
   const y=shot?Math.max(r,flightHeight(b,e,shot,H,E)(0)):r+.04;
   const n=low?20:38;
   for(let j=0;j<n;j++){
    const q=t*10+j*tau/n,v=Math.sin(q),w=Math.cos(q),size=r*(.92+.08*Math.sin(5*q+t*7)),side=.12*r*Math.sin(q*3+t);
    const x=center.x+dx*v*size+dz*side,z=center.z+dz*v*size-dx*side;
    piece(x,Math.max(.05,y+w*size),z,r*.16,r*.31,r*.14,heading,q+Math.PI/2,0xff3806,j%3===0?.85:.34);
    piece(x,Math.max(.06,y+w*size+.14*r),z,r*.10,r*(.19+.23*Math.sin(j*13+t*6)**2),r*.09,heading,-.48,0xff450b,.12);
   }
   lamp.position.set(center.x,y,center.z);lamp.intensity=low?1.3:2.6;lamp.color.setHex(hues.fire);
  }
  for(const p of s.projectiles||[]){
   if(p.dead||p===shot&&fire)continue;
   const type=p.type||a?.type||'normal',angle=Math.atan2(p.vx,p.vz),height=flightHeight(b,e,p,H,E),n=low?6:13;
   for(let j=0;j<n;j++){
    const f=j/n,len=f*Math.min(1.45,Math.hypot(p.x-b.x,p.z-b.z)),q=j*2.4+t*13,w=(1-f)*.084;
    piece(p.x-Math.sin(angle)*len+Math.cos(angle)*Math.sin(q)*f*.16,height(len)+Math.cos(q)*f*.13+(type==='fire'?f*.2:0),p.z-Math.cos(angle)*len-Math.sin(angle)*Math.sin(q)*f*.16,w,w*(type==='water'?2.9:1.75),w,angle,1.57+Math.sin(q)*.19,hues[type]??hues.normal,type==='fire'?(1-f)*.84:0);
   }
  }
  for(const f of s.fx||[]){
   if(!f.actual||f.blocked||seen.has(f)||f.t<0||f.t>.32||!Number.isFinite(f.x+f.z))continue;
   seen.add(f);const m=marks[cursor++%marks.length];m.age=f.t;m.type=f.type||'normal';m.size=forceScale(f);
   m.u.family.value=m.type==='fire'?5:m.type==='water'?1:m.type==='ice'?2:['electric','ground','rock','fighting','steel'].includes(m.type)?3:['ghost','psychic','dragon','fairy','poison','dark'].includes(m.type)?4:0;
   m.mesh.position.set(f.x,.018,f.z);m.u.tint.value.setHex(hues[m.type]??hues.normal);
  }
  burst.draw(marks,low);
  for(const m of marks){
   if(m.age>=2){m.mesh.visible=false;continue}
   const age=m.age;m.age+=Math.max(0,dt||0);
   const v=age/2,r=m.size*(m.type==="ice"?.16+.84*Math.min(1,age*2.7):.48+.52*(1-Math.exp(-age*12)));
   m.mesh.visible=true;m.mesh.scale.setScalar(r);m.u.progress.value=v;m.u.fade.value=.69*(1-v)**2;m.u.heat.value=Math.exp(-age*3.2);
   const {x,z}=m.mesh.position;
   if(age<.4){
    const type=m.type,k=age/.4,n=low?7:15;
    for(let i=0;i<n;i++){
     const q=i*2.39996,u=(.55+.45*Math.sin(i*31)**2),d=m.size*k*(.54+u),w=.058*m.size*(1-k);
     const lift=type==='fire'?k*1.35:4*k*(1-k)*(type==='water'?.74:.43);
     piece(x+Math.sin(q)*d,.045+lift*u*m.size,z+Math.cos(q)*d,w,w*(['ice','electric','steel'].includes(type)?4:type==='rock'?1:2.3),w,q,type==='fire'?.25:k*2.5,hues[type]??hues.normal,type==='fire'?1-k:0);
    }
    if(!low&&lamp.intensity===0){lamp.position.set(x,.49,z);lamp.color.copy(m.u.tint.value);lamp.intensity=(type==="electric"?2.45:type==="fire"?2:1.55)*Math.min(1.25,m.size)*(1-k)**2}
   }
  }
  if(pieces.count){pieces.visible=true;pieces.instanceMatrix.needsUpdate=true;pieces.instanceColor.needsUpdate=true}
 }
 return {draw};
}
