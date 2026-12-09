import {sampleClip,selectClip} from './animation-v16.mjs';
import * as T from 'three';
const clamp01=v=>Math.max(0,Math.min(1,v));const AX=new T.Vector3(1,0,0),AY=new T.Vector3(0,1,0),AZ=new T.Vector3(0,0,1);
function rigFor(model,orient,holder,id,clips=[]){
 const bones=new Map(),rest=new Map();model.traverse(o=>{if(o.isBone){const name=o.name.replace(/^\d+\s*/,'').replace(/_\d+$/,'');bones.set(name,o);rest.set(o,o.quaternion.clone());}});
 const meshes=[];model.traverse(o=>{if(o.isMesh&&o.geometry?.attributes.position){meshes.push({mesh:o,indices:[]});o.frustumCulled=false;}});
 const native=[];if(id===25){const clip=clips.find(c=>/impactrueno|thunder/i.test(c.name));if(clip){const byName=new Map([...rest.keys()].map(b=>[b.name,b]));for(const tr of clip.tracks){if(!tr.name.endsWith('.quaternion'))continue;const bone=byName.get(tr.name.slice(0,-11));if(bone&&!/root|origin|camera/i.test(bone.name))native.push({bone,interpolant:tr.createInterpolant(new Float32Array(4)),duration:clip.duration});}}}return {bones,rest,meshes,native,id,holder,orient,phase:0,age:0,mode:null,scanAge:1,offset:0};
}
function turn(r,name,axis,angle){const b=r.bones.get(name);if(!b)return;b.quaternion.multiply(new T.Quaternion().setFromAxisAngle(axis,angle));}
function aimWing(r,side,angle){const b=r.bones.get(side+'Arm'),child=r.bones.get(side+'ForeArm');if(!b||!child||!b.parent)return;r.holder.updateWorldMatrix(true,true);const from=child.getWorldPosition(new T.Vector3()).sub(b.getWorldPosition(new T.Vector3())).normalize(),x=r.orient.worldToLocal(b.getWorldPosition(new T.Vector3())).x,sign=Math.sign(x)||(side==='L'?1:-1);const direction=new T.Vector3(sign*Math.cos(angle),Math.sin(angle),-.16).normalize().applyQuaternion(r.orient.getWorldQuaternion(new T.Quaternion()));const change=new T.Quaternion().setFromUnitVectors(from,direction);const wanted=change.multiply(b.getWorldQuaternion(new T.Quaternion()));b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(wanted));b.updateWorldMatrix(false,true);}
function pose(s,mode,dt,motion){
 const r=s.rig;if(r.id===16&&mode==='idle'&&(r.mode==='run'||r.mode==='land'&&r.age<.35))mode='land';if(r.mode!==mode){r.mode=mode;r.age=0;}r.age+=dt;
 const move=mode==='run';r.phase+=dt*(move?Math.max(.35,Math.min(3.2,motion.speed*.85)) :1);
 const [name,u]=selectClip(r.id,mode,motion,r.age,r.phase);
 if(name!==r.clip){r.clip=name;r.blendAge=0;r.fromPose=new Map([...r.rest.keys()].map(b=>[b,b.quaternion.clone()]));r.fromBody=r.body?{...r.body}:null;}
 r.blendAge=(r.blendAge||0)+dt;
 const v=sampleClip(r.id,name,u),blend=mode==='hit'?1:Math.min(1,r.blendAge/.105),smooth=blend*blend*(3-2*blend);
 for(const [b,q] of r.rest)b.quaternion.copy(q);
 if(r.id===25){
  if(mode==='attack'&&r.native.length){const a=Math.max(0,Math.min(1,u*7,(1-u)*7))*.55;for(const n of r.native)n.bone.quaternion.slerp(new T.Quaternion().fromArray(n.interpolant.evaluate(n.duration*u)),a);}
  turn(r,'Spine1',AX,v.sp);turn(r,'Spine2',AX,v.sp*.34);turn(r,'Head',AX,v.head);turn(r,'Tail1',AY,v.tail);turn(r,'Tail2',AZ,v.tail*.48);
  for(const [side,sign] of [['L',1],['R',-1]]){const arm=sign===1?v.armL:v.armR,leg=sign===1?v.legL:v.legR;turn(r,side+'Ear1',AZ,v.ear*sign);turn(r,side+'Thigh',AX,leg);turn(r,side+'Leg',AX,v.knee);turn(r,side+'Foot',AX,-leg*.30-v.knee*.22);turn(r,side+'Arm',AX,arm);turn(r,side+'ForeArm',AX,arm*.25);}
 }else{
  for(const side of ['L','R']){aimWing(r,side,v.wing);turn(r,side+'ForeArm',AY,Math.abs(v.wing)*.12);turn(r,side+'Thigh',AX,v.feet*.4);turn(r,side+'Leg',AX,v.feet);}
  turn(r,'Head',AX,v.head);turn(r,'Tail1',AY,v.tail);
 }
 if(r.fromPose&&smooth<1)for(const [b,q] of r.fromPose)b.quaternion.copy(q.clone().slerp(b.quaternion.clone(),smooth));
 const body={lean:v.lean,roll:v.roll*(name==='dodge'||name==='strafe'||name==='bank'?(Math.sign(motion.side)||1):1),lift:v.lift};
 if(r.fromBody&&smooth<1)for(const k of Object.keys(body))body[k]=T.MathUtils.lerp(r.fromBody[k],body[k],smooth);
 r.body=body;return body;
}
// Skin-aware contact: exact full minimum on a periodic scan, cached block minima between scans.
const gv=new T.Vector3();
function settle(s,dt,flight,low=false){const r=s.rig;r.holder.position.y=0;s.root.updateMatrixWorld(true);r.scanAge+=dt;const scan=r.scanAge>=(low?.55:.32);if(scan)r.scanAge=0;let min=Infinity;
 for(const entry of r.meshes){const m=entry.mesh,n=m.geometry.attributes.position.count;if(!n)continue;if(m.isSkinnedMesh)m.skeleton.update();if(scan||!entry.indices.length){const count=Math.min(low?32:64,n),block=Math.ceil(n/count),indices=[];let best=Infinity,index=0;for(let i=0;i<n;i++){m.getVertexPosition(i,gv).applyMatrix4(m.matrixWorld);if(gv.y<best){best=gv.y;index=i;}if((i+1)%block===0||i===n-1){indices.push(index);min=Math.min(min,best);best=Infinity;}}entry.indices=indices;}else for(const i of entry.indices){m.getVertexPosition(i,gv).applyMatrix4(m.matrixWorld);min=Math.min(min,gv.y);}}
 if(Number.isFinite(min))s.root.matrix.elements[13]+=.018+Math.max(0,flight)-min;s.root.matrixWorldNeedsUpdate=true;s.root.updateMatrixWorld(true);
}
export {rigFor,pose,settle,clamp01};