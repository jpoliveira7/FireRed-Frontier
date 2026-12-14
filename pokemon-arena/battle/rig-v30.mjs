import {nativeBlendKey6086} from './native-selection-v6086.mjs?v=608006b';
import {contactBlocks394,refreshContact394,initialContact394} from './contact-budget-v394.mjs?v=599000';
import {ground607,support608} from './animation-engine-v607.mjs?v=607001';
import {createPoseBlend391,blendPose391} from './pose-transition-v391.mjs?v=391000';
import {attachFinal,poseFinal,specs} from './final-models-v323.mjs?v=660000';
import {attachMimikyu,poseMimikyu} from './mimikyu-native-v3120.mjs';
import {attachLucario,poseLucario} from './lucario-native-v3118.mjs?v=31190';
import {attachDitto,poseDitto} from './ditto-native-v3110.mjs';
import {attachLarvitar,poseLarvitar} from './larvitar-native-v3113.mjs?v=31190';
import {attachTyranitar,poseTyranitar} from './tyranitar-native-v3115.mjs?v=31190';
import {attachPachirisu,posePachirisu} from './pachirisu-native-v3114.mjs?v=31190';
import {attachDratini,poseDratini} from './dratini-native-v319.mjs?v=31190';
import {attachEevee,poseEevee} from './eevee-native-v318.mjs?v=31190';
import {attachMarill,poseMarill} from './marill-native-v317.mjs?v=31190';
import {attachCharmander,poseCharmander} from './charmander-native-v315.mjs?v=31190';
import {attachMewtwo,poseMewtwo} from './mewtwo-native-v314.mjs?v=31190';
import {attachCharizard,poseCharizard} from './charizard-native-v313.mjs?v=31190';
import {attachStadiumPikachu,poseStadium} from './pikachu-stadium-v311.mjs';
import {attachPikachu351,posePikachu351} from './pikachu-native-v351.mjs?v=391000';
import {sampleMachampRun,runWeight} from './machamp-run-clip-v310.mjs';
import {collectNativeCombat,nativeCombatPose} from './native-combat-v310.mjs';
import {machampFrame,machampAction} from './machamp-choreography-v300.mjs?v=3000';
import {attachArticulation,applyArticulation,anatomicalTraits} from './anatomical-motion-v290.mjs?v=2900';
import {speciesPerformance} from './species-performance-v271.mjs?v=2740';
import {flameMotion} from './visual-fidelity-v274.mjs';
import {attachFallback,animateFallback} from './adaptive-motion-v260.mjs?v=2612';
import {attachKabutoDeform,animateKabuto} from './kabuto-motion-v2591.mjs';
import {locomotionProfile,signaturePose} from './living-motion-v216.mjs?v=2540';
import * as T from 'three';
import {anatomy,skeletalPose} from './anatomy-v205.mjs?v=210';
import {createMotionState,advanceMotion} from './motion-v30.mjs?v=260';
import {attachFace,updateFace} from './face-v30.mjs';
import {collectNative,nativePose} from './native-pikachu-v29.mjs';
const clamp01=v=>Math.max(0,Math.min(1,v));
const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),tmp=new T.Vector3();
const canonical=name=>{let k=name.replace(/^\d+\s*/,'').replace(/_\d+$/,'').toLowerCase().replace(/^bip001\s*/,'').replace(/[_\s]/g,'');return k.replace(/^([lr])upperarm$/,'$1arm').replace(/^([lr])calf$/,'$1leg');};
function rigFor(model,orient,holder,id,clips=[],clipMap=null,stadium=false){
 const bones=new Map(),rest=new Map(),positions=new Map(),meshes=[];model.traverse(o=>{if(o.isBone){const key=canonical(o.name);bones.set(key,o);if(id===95){const numbered=/^bone(\d{3})$/.exec(key);if(numbered){const n=Number(numbered[1]);if(n>=2&&n<=12)bones.set('spine'+(n-1),o);else if(n===13)bones.set('head',o);}}rest.set(o,o.quaternion.clone());positions.set(o,o.position.clone());}if(o.isMesh&&o.geometry?.attributes.position){meshes.push({mesh:o,indices:[]});o.frustumCulled=false;}});
 const root=holder.parent;root.updateWorldMatrix(true,true);const legs=[];
 for(const side of ['l','r']){const hip=bones.get(side+'thigh'),knee=bones.get(side+'leg'),foot=bones.get(side+'foot');if(!hip||!knee||!foot)continue;const a=hip.getWorldPosition(new T.Vector3()),b=knee.getWorldPosition(new T.Vector3()),c=foot.getWorldPosition(new T.Vector3()),ab=b.clone().sub(a),ac=c.clone().sub(a),pole=ab.clone().addScaledVector(ac,-ab.dot(ac)/(ac.lengthSq()||1));if(pole.lengthSq()<1e-10)pole.set(0,0,-1);const inv=root.getWorldQuaternion(new T.Quaternion()).invert();legs.push({side,hip,knee,foot,restFoot:root.worldToLocal(c.clone()),pole:pole.normalize().applyQuaternion(inv),footRot:inv.clone().multiply(foot.getWorldQuaternion(new T.Quaternion())),l1:a.distanceTo(b),l2:b.distanceTo(c)});}
 const flameMaterials=new Set();if([4,5,6].includes(id))model.traverse(o=>{if(o.isMesh)for(const mat of (Array.isArray(o.material)?o.material:[o.material])){if(mat?.emissiveMap&&/flame|fire/i.test(o.name+' '+mat.name))flameMaterials.add(mat);}});const flameRest=[...flameMaterials].map(mat=>({mat,intensity:mat.emissiveIntensity}));
 const face=[];model.traverse(o=>{if(o.morphTargetDictionary&&o.morphTargetInfluences){for(const [name,index] of Object.entries(o.morphTargetDictionary))if(/blink|eye.?close/i.test(name))face.push({o,index});}});
 const rig={id,clips,bones,rest,positions,meshes,legs,face,flameRest,faceAtlas:stadium?null:attachFace(model,id,T),native:id===25&&!stadium?collectNative(model,bones,clips,T):[],holder,orient,root,clock:createMotionState(),scanAge:1,body:null,transition:null,mode:'',mixAge:0};
 if(stadium&&id===417){rig.pachirisu=attachPachirisu(model,clips,T);return rig;}
 if(stadium&&specs[id]){rig.final=attachFinal(id,model,clips,T);return rig;}
 if(stadium&&id===778){rig.mimikyu=attachMimikyu(model,clips,T);return rig;}
 if(stadium&&id===448){rig.lucario=attachLucario(model,clips,T);return rig;}
 if(stadium&&id===248){rig.tyranitar=attachTyranitar(model,clips,T);return rig;}
 if(stadium&&id===246){rig.larvitar=attachLarvitar(model,clips,T);return rig;}
 if(stadium&&id===132){rig.ditto=attachDitto(model,clips,T);return rig;}
 if(stadium&&id===147){rig.dratini=attachDratini(model,clips,T);return rig;}
 if(stadium&&id===133){rig.eevee=attachEevee(model,clips,T);return rig;}
 if(stadium&&id===183){rig.marill=attachMarill(model,clips,T);return rig;}
 if(stadium&&id===4){rig.charmander=attachCharmander(model,clips,T);const body=rig.meshes.filter(x=>x.mesh.material?.name==='body');if(body.length)rig.meshes=body;return rig;}
 if(stadium&&id===150){rig.mewtwo=attachMewtwo(model,clips,T);const body=rig.meshes.filter(x=>x.mesh.material?.name==='body_a');if(body.length)rig.meshes=body;return rig;}
 if(stadium&&id===6){rig.charizard=attachCharizard(model,clips,T);return rig;}
 if(stadium&&id===25){if(clips.some(c=>c.name==='Jumping Melee Attack'))rig.pikachu351=attachPikachu351(model,clips,T);else rig.stadium=attachStadiumPikachu(model,clips,T);return rig;}
 rig.articulation=attachArticulation(rig,T);
 if(id===68)for(const c of rig.articulation.arms)c.digits=discoverDigits(c,rig);
 if(id===68)rig.nativeCombat=collectNativeCombat(rig,model,clips,T,clipMap);
 return rig;
}
// Rotate about an actual character-space axis, not an arbitrary imported bone axis.
function turn(r,name,axis,angle){const b=r.bones.get(name.toLowerCase());if(!b||!b.parent||Math.abs(angle)<1e-6)return;b.parent.updateWorldMatrix(true,false);r.root.getWorldQuaternion(q1);b.parent.getWorldQuaternion(q2).invert();tmp.copy(axis).applyQuaternion(q1).applyQuaternion(q2).normalize();b.quaternion.premultiply(q3.setFromAxisAngle(tmp,angle));b.updateWorldMatrix(false,true);}
function aim(b,child,target){if(!b||!child||!b.parent)return;b.updateWorldMatrix(true,true);const pos=b.getWorldPosition(new T.Vector3()),from=child.getWorldPosition(new T.Vector3()).sub(pos),to=target.clone().sub(pos);if(from.lengthSq()<1e-9||to.lengthSq()<1e-9)return;from.normalize();to.normalize();const change=new T.Quaternion().setFromUnitVectors(from,to),wanted=change.multiply(b.getWorldQuaternion(new T.Quaternion()));b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(wanted));b.updateWorldMatrix(false,true);}
function footIK(r,leg,offset){if(!offset)return;const {hip,knee,foot,l1,l2}=leg;if(l1<.0001||l2<.0001)return;const limit=(l1+l2)*.48,shift=new T.Vector3(offset.x||0,offset.y||0,offset.z||0);if(shift.length()>limit)shift.setLength(limit);const a=hip.getWorldPosition(new T.Vector3()),goal=r.root.localToWorld(leg.restFoot.clone().add(shift)),vec=goal.clone().sub(a),dist=vec.length();if(dist<.0001)return;vec.multiplyScalar(1/dist);const d=Math.max(Math.abs(l1-l2)+.0001,Math.min(l1+l2-.0001,dist)),along=(l1*l1-l2*l2+d*d)/(2*d),height=Math.sqrt(Math.max(0,l1*l1-along*along));const pole=leg.pole.clone().applyQuaternion(r.root.getWorldQuaternion(new T.Quaternion()));pole.addScaledVector(vec,-pole.dot(vec));if(pole.lengthSq()<1e-8)pole.crossVectors(vec,X);if(pole.lengthSq()<1e-8)pole.crossVectors(vec,Y);pole.normalize();const joint=a.clone().addScaledVector(vec,along).addScaledVector(pole,height),end=a.clone().addScaledVector(vec,d);aim(hip,knee,joint);aim(knee,foot,end);if(offset.plant){const want=r.root.getWorldQuaternion(new T.Quaternion()).multiply(leg.footRot);foot.quaternion.copy(foot.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(want));foot.updateWorldMatrix(false,true);}}
function wing(r,side,angle,fold){
 const arm=r.bones.get(side+'arm'),fore=r.bones.get(side+'forearm'),hand=r.bones.get(side+'hand');if(!arm||!fore)return;
 const sign=Math.sign(r.root.worldToLocal(arm.getWorldPosition(new T.Vector3())).x)||(side==='l'?1:-1),f=clamp01(fold),q=r.root.getWorldQuaternion(new T.Quaternion());
 const d1=new T.Vector3(sign*Math.cos(angle)*(1-.62*f),Math.sin(angle),-.12-.45*f).normalize().applyQuaternion(q);
 aim(arm,fore,arm.getWorldPosition(new T.Vector3()).add(d1));
 if(hand){const d2=new T.Vector3(sign*(1-f*.98),-.12-f*.24,-.12-f*1.0).normalize().applyQuaternion(q);aim(fore,hand,fore.getWorldPosition(new T.Vector3()).add(d2));turn(r,side+'hand',X,f*.24);}
}
// Derive finger flexion axes from the imported rest skeleton, rather than assuming exporter-local X.
function discoverDigits(c,r){
 const joints=[],hand=c.hand,origin=hand.getWorldPosition(new T.Vector3()),finger=/finger|thumb|index|middle|ring|pinky|little|digit/i;
 hand.traverse(b=>{if(b===hand||!b.isBone||!finger.test(b.name))return;const child=b.children.find(o=>o.isBone);if(!child)return;
  const from=b.getWorldPosition(new T.Vector3()),dir=child.getWorldPosition(new T.Vector3()).sub(from);if(dir.lengthSq()<1e-10)return;dir.normalize();
  const towardPalm=origin.clone().sub(from);towardPalm.addScaledVector(dir,-towardPalm.dot(dir));
  if(towardPalm.lengthSq()<1e-8){towardPalm.set(-c.side,-.5,0).applyQuaternion(r.root.getWorldQuaternion(new T.Quaternion()));towardPalm.addScaledVector(dir,-towardPalm.dot(dir));}
  if(towardPalm.lengthSq()<1e-8)return;
  const axis=new T.Vector3().crossVectors(dir,towardPalm.normalize()).normalize().applyQuaternion(b.getWorldQuaternion(new T.Quaternion()).invert());
  joints.push({bone:b,axis,weight:/thumb/i.test(b.name)?.55:.85});
 });return joints;
}
function poseHand(c,d,r){
 const axis=c.hand.getWorldPosition(new T.Vector3()).sub(c.elbow.getWorldPosition(new T.Vector3()));
 if(axis.lengthSq()>1e-9){axis.normalize().applyQuaternion(c.hand.getWorldQuaternion(new T.Quaternion()).invert());c.hand.quaternion.multiply(new T.Quaternion().setFromAxisAngle(axis,d.wrist||0));c.hand.updateWorldMatrix(false,true);}
 for(const j of c.digits||[]){const rest=r.rest.get(j.bone);if(rest)j.bone.quaternion.copy(rest).multiply(new T.Quaternion().setFromAxisAngle(j.axis,(d.grip||0)*j.weight));}
}
function pose(s,mode,dt,m){
 const r=s.rig;
 // These native adapters switch clips immediately. Other species already use
 // weighted native/captured transitions inside their own pose controllers.
 const adapter=r.final||r.pikachu351;
 if(adapter){
  const state=r.blend391??=createPoseBlend391(r.rest.keys());
  const body=r.final?poseFinal(adapter,mode,dt,m):posePikachu351(adapter,mode,dt,m);
  const key=r.id===82&&r.final&&adapter.name===adapter.s.clips[0]?'magneton-hover':r.id===82&&r.final&&adapter.name===adapter.s.clips[2]?'magneton-glide':nativeBlendKey6086(mode,adapter.name,m);
  return blendPose391(state,key,mode,dt,m,body)
 }
 return poseLegacy391(s,mode,dt,m);
}
function capture599(r){
 if(!r.transition){
  r.transition=new Map();r.fromPositions=new Map();
  for(const b of r.rest.keys()){
   r.transition.set(b,b.quaternion.clone());r.fromPositions.set(b,b.position.clone());
  }
 }else for(const [b,q] of r.transition){
  q.copy(b.quaternion);r.fromPositions.get(b).copy(b.position);
 }
}
function poseLegacy391(s,mode,dt,m){
 if(s.rig.final)return poseFinal(s.rig.final,mode,dt,m);
 if(s.rig.pachirisu)return posePachirisu(s.rig.pachirisu,mode,dt,m);
 if(s.rig.mimikyu)return poseMimikyu(s.rig.mimikyu,mode,dt,m);
 if(s.rig.lucario)return poseLucario(s.rig.lucario,mode,dt,m);
 if(s.rig.tyranitar)return poseTyranitar(s.rig.tyranitar,mode,dt,m);
 if(s.rig.larvitar)return poseLarvitar(s.rig.larvitar,mode,dt,m);
 if(s.rig.ditto)return poseDitto(s.rig.ditto,mode,dt,m);
 if(s.rig.dratini)return poseDratini(s.rig.dratini,mode,dt,m);
 if(s.rig.eevee)return poseEevee(s.rig.eevee,mode,dt,m);
 if(s.rig.marill)return poseMarill(s.rig.marill,mode,dt,m);
 if(s.rig.charmander)return poseCharmander(s.rig.charmander,mode,dt,m);
 if(s.rig.mewtwo)return poseMewtwo(s.rig.mewtwo,mode,dt,m);
 if(s.rig.charizard)return poseCharizard(s.rig.charizard,mode,dt,m);
 if(s.rig.pikachu351)return posePikachu351(s.rig.pikachu351,mode,dt,m);
 if(s.rig.stadium)return poseStadium(s.rig.stadium,mode,dt,m);
 const r=s.rig,key=r.id===68?mode+'|'+machampAction(mode,m)+'|'+(['attack','rush','wind','strike'].includes(mode)?m.style||0:0):mode;const strike=mode==='attack'||mode==='rush'||mode==='strike'||mode==='wind';
 const phase=strike&&Number.isFinite(m.ap)?m.ap:0;
 const changed=strike&&(r.move599!==m.attackName||r.phase599>.68&&phase<.18);
 if(m.reset||!r.mode){
  r.fromBody=null;r.mixAge=1;
 }else if(r.mode!==key||changed){
  capture599(r);
  r.fromBody=r.body?{...r.body}:null;r.mixAge=0;
 }
 r.mode=key;r.move599=m.attackName;r.phase599=phase;
 r.mixAge+=dt;
 const custom=r.id!==25&&r.id!==16,family=anatomy(r.id),motionId=custom?(family==='bird'?16:25):r.id;const motion=m.actorSide===0&&motionId===16?{...m,enemyWind:m.ap,enemyStrike:m.ap}:m;
 const v=advanceMotion(r.clock,motionId,mode,dt,{...motion,traits:anatomicalTraits(r.articulation?.profile,locomotionProfile(r.id))});let customBody=null;
 for(const [b,q] of r.rest){b.quaternion.copy(q);b.position.copy(r.positions.get(b));}r.root.updateWorldMatrix(true,true);
 if(custom){const result=skeletalPose(r.id,mode,v,r.clock,m);customBody=result.body;for(const [name,axis,angle] of result.bones)turn(r,name,axis==='x'?X:axis==='y'?Y:Z,angle);if(family==='bird'){for(const side of ['l','r'])wing(r,side,v.wing,v.wingFold);for(const leg of r.legs)footIK(r,leg,leg.side==='l'?v.footL:v.footR);}else if(family==='biped'){for(const leg of r.legs)footIK(r,leg,leg.side==='l'?v.footL:v.footR);}}else{
 turn(r,'Spine1',X,v.spineX);turn(r,'Spine2',Y,v.spineY);turn(r,'Spine3',X,v.spineX*.35);turn(r,'Head',X,v.headX);turn(r,'Head',Y,v.headY);turn(r,'Head',Z,v.headZ);turn(r,'Waist',X,v.spineX*.28);turn(r,'Tail1',Y,v.tail);turn(r,'Tail2',Z,v.tail*.48);turn(r,'Tail3',Y,v.tail*.30);
 if(r.id===25){for(const [side,sign] of [['l',1],['r',-1]]){turn(r,side+'Ear1',Z,v.ear*sign);turn(r,side+'Ear2',X,v.ear*.6);turn(r,side+'Ear3',Z,v.ear*.3*sign);turn(r,side+'Shoulder',X,(side==='l'?v.armL:v.armR)*.22);turn(r,side+'Arm',X,side==='l'?v.armL:v.armR);turn(r,side+'Arm',Z,(side==='l'?1:-1)*.12);turn(r,side+'ForeArm',X,side==='l'?v.elbowL:v.elbowR);turn(r,side+'Hand',Y,v.spineY*sign*.5);}
 for(const leg of r.legs)footIK(r,leg,leg.side==='l'?v.footL:v.footR);
 }else{for(const side of ['l','r']){wing(r,side,v.wing,v.wingFold);turn(r,side+'Thigh',X,v.feet*.65);turn(r,side+'Leg',X,-v.feet*.35);turn(r,side+'Foot',X,v.feet*.4);turn(r,side+'Feeler1',Z,v.ear*.4);}for(const leg of r.legs)if(leg.side==='l'?v.footL:v.footR)footIK(r,leg,leg.side==='l'?v.footL:v.footR);turn(r,'LowerBeak',X,v.beak);turn(r,'Hair',X,v.ear*.35);}
 if(r.id===25)nativePose(r,mode,m,v,T);}
 if(r.kabuto)animateKabuto(r.kabuto,mode,dt,r.clock,m);
 if(r.adaptive)animateFallback(r.adaptive,mode,dt,r.clock,m);
 const perf=speciesPerformance(r.id,mode,r.clock,m);for(const [name,axis,angle] of perf.bones)turn(r,name,axis==='x'?X:axis==='y'?Y:Z,angle);const sig=signaturePose(r.id,mode,m);for(const [name,axis,angle] of sig.bones)turn(r,name,axis==='x'?X:axis==='y'?Y:Z,angle*(r.id===25||r.id===16?.5:1));
 if([4,5,6].includes(r.id)){let i=0;for(const [name] of r.bones){if(!/flame|fire/.test(name))continue;const f=flameMotion(r.clock.time,i++,mode);turn(r,name,X,f.x);turn(r,name,Z,f.z);}for(const {mat,intensity} of r.flameRest)if(Number.isFinite(intensity))mat.emissiveIntensity=intensity*flameMotion(r.clock.time,0,mode).glow;}
 // Machamp uses individual choreography rather than generic arm overrides.
 let individual=null;
 if(r.id===68&&r.articulation?.arms.length===4){
  individual=machampFrame(mode,r.clock,m);
  for(const [b,q] of r.rest){b.quaternion.copy(q);b.position.copy(r.positions.get(b));}
  r.root.updateWorldMatrix(true,true);
  turn(r,'waist',Y,individual.twist*.35);turn(r,'spine1',Y,individual.twist*.35);turn(r,'spine2',Y,individual.twist*.30);turn(r,'spine1',X,individual.lean*.35);turn(r,'head',Y,-individual.twist*.2);
  const pelvis=r.bones.get('pelvis')||r.bones.get('hips')||r.bones.get('waist');if(pelvis?.parent&&(individual.crouch>0||individual.weight)){const shift=new T.Vector3(individual.weight||0,-individual.crouch,0);r.root.localToWorld(shift);pelvis.position.copy(pelvis.parent.worldToLocal(pelvis.getWorldPosition(new T.Vector3()).add(shift.sub(r.root.getWorldPosition(new T.Vector3())))));pelvis.updateWorldMatrix(false,true);}
  for(const leg of r.legs){const offset=individual.feet[leg.side==='l'?0:1];footIK(r,leg,offset);}
  for(const c of r.articulation.arms){const slot=(c.lower?2:0)+(c.side<0?1:0),d=individual.arms[slot],q=r.root.getWorldQuaternion(new T.Quaternion());
   const target=(bone,dir)=>bone.getWorldPosition(new T.Vector3()).add(new T.Vector3(...dir).normalize().applyQuaternion(q));
   aim(c.arm,c.elbow,target(c.arm,d.upper));aim(c.elbow,c.hand,target(c.elbow,d.fore));poseHand(c,d,r);
  }
  const w=runWeight(individual.action,r.clock,m);
  r.importedRunWeight=w;
  if(w>0){
   const f=sampleMachampRun(r.clock.phase),q=r.root.getWorldQuaternion(new T.Quaternion());
   const retarget=(bone,child,dir)=>{if(!bone||!child)return;const start=bone.getWorldPosition(new T.Vector3()),current=child.getWorldPosition(new T.Vector3()).sub(start).normalize(),wanted=new T.Vector3(...dir).applyQuaternion(q);aim(bone,child,start.clone().add(current.lerp(wanted,w).normalize()));};
   for(const c of r.articulation.arms){const slot=(c.lower?2:0)+(c.side<0?1:0);retarget(c.arm,c.elbow,f[slot*2]);retarget(c.elbow,c.hand,f[slot*2+1]);}
   for(const leg of r.legs){const l=leg.side==='l',index=l?8:10;retarget(leg.hip,leg.knee,f[index]);retarget(leg.knee,leg.foot,f[index+1]);retarget(leg.foot,r.bones.get(leg.side+'toe'),f[l?12:13]);}
  }
  if(nativeCombatPose(r,mode,individual.action,m,T)){individual.lean=0;individual.roll=0;individual.lift=0;r.nativeCombatActive=true;}else r.nativeCombatActive=false;
 }else applyArticulation(r,mode,m,T);
 updateFace(r.faceAtlas,r.id,mode,r.clock.age,r.clock.time,m.hpRatio??1,r.id===16?m.enemyStrike||0:m.ap||0,m.kind);
 for(const f of r.face){const p=(r.clock.time+1.6)%3.7;f.o.morphTargetInfluences[f.index]=p<.13?Math.sin(p/.13*Math.PI):0;}
 const u=clamp01(r.mixAge/(mode==='hit'||mode==='dodge'?.045:strike?.09:individual?.action==='run'?.20:individual?.action==='guard'?.12:.14)),blend=u*u*(3-2*u);if(r.transition&&blend<1)for(const [b,q] of r.transition){b.quaternion.slerp(q,1-blend).normalize();if(r.fromPositions?.has(b))b.position.lerp(r.fromPositions.get(b),1-blend);}
 const body=individual?{lean:individual.lean,roll:individual.roll,lift:individual.lift,breath:0}:customBody||{lean:v.lean,roll:v.roll,lift:v.lift,breath:v.breath};if(!individual)for(const key of ['lean','roll','lift'])body[key]=(body[key]||0)+sig.body[key]+perf.body[key];body.lift=Math.max(0,body.lift);if(r.fromBody&&blend<1)for(const k of Object.keys(body))body[k]=T.MathUtils.lerp(r.fromBody[k]||0,body[k],blend);r.body=body;return body;
}
// Skin-aware contact: exact full minimum on a periodic scan, cached block minima between scans.
const gv=new T.Vector3();
function settle(s,dt,flight,low=false,mode='idle',reset=false,scene=false,stableEntrance=false){
 const r=s.rig;r.holder.position.y=0;
 const apply=y=>{s.root.matrix.elements[13]=y;s.root.matrixWorldNeedsUpdate=true;s.root.updateMatrixWorld(true);};
 // Opening choreography owns lift; never feed animated mesh minima back into its root.
 if(stableEntrance){s.contact441=undefined;s.lastRest595=undefined;apply(support608(s.support608??={},.018,dt,'idle',reset,s.height)+Math.max(0,flight));return;}
 // Magneton floats using its native tracks; do not chase moving mesh minima.
 if(r.id===82&&r.final&&!scene){s.contact441=undefined;s.lastRest595=undefined;s.support608=undefined;apply(.018);return;}
 const rest=mode==='idle'||mode==='guard';
 if(!scene&&rest){s.contact441=undefined;apply(support608(s.support608??={},.018,dt,mode,reset,s.height));return;}
 if(scene)s.support608=undefined;else s.contact441=undefined;
 s.root.updateMatrixWorld(true);let min=Infinity;
 // One bounded sweep per rig; the old implementation scanned every vertex at once.
 const entries=r.meshes;const total=r.vertices394??=entries.reduce((n,e)=>n+e.mesh.geometry.attributes.position.count,0);const budget=Math.min(low?620:1500,Math.max(96,Math.ceil(total*Math.max(dt,1/120)/(low?1.25:.85))));const resting599=mode==='idle'||mode==='guard';
 const share=Math.max(2,Math.floor(budget*(resting599?.5:1)/Math.max(1,entries.length)));
 const seenSkeletons=r.skeletons394??=new Set();seenSkeletons.clear();
 for(const entry of entries){
  const m=entry.mesh,n=m.geometry.attributes.position.count;if(!n)continue;
  if(m.isSkinnedMesh&&!seenSkeletons.has(m.skeleton)){m.skeleton.update();seenSkeletons.add(m.skeleton)}
  const read=i=>m.getVertexPosition(i,gv).applyMatrix4(m.matrixWorld).y;
  const fresh599=!entry.blocks394;
  if(fresh599){entry.blocks394=contactBlocks394(n,low?32:48);initialContact394(entry.blocks394,read,low?5:8);entry.cursor394=0;}
  if(dt>0&&!fresh599){const refresh=refreshContact394(entry.blocks394,entry.cursor394,share,read);entry.cursor394=refresh.cursor;}
  for(const b of entry.blocks394)min=Math.min(min,read(b.index));
 }
 if(Number.isFinite(min)){
 if(mode==='idle'||mode==='guard'){
  const band=Math.min(.009,.005*(s.height||1));
  if(!reset&&Math.abs(flight-(s.lastRest595??flight))<band)flight=s.lastRest595??flight;
  s.lastRest595=flight;
 }else s.lastRest595=undefined;
 }
 const target=Number.isFinite(min)?.018-min:.018;
 const ground=scene?ground607(s.contact441??={},target,dt,mode,reset,s.height):support608(s.support608??={},target,dt,mode,reset,s.height);
 apply(ground+Math.max(0,flight));
}

// Reject rigs whose named bones cannot actually receive the procedural animation.
function strictRig(r){
 if(r.id===140&&r.bones.size<3){r.kabuto=attachKabutoDeform(r.meshes);return !!r.kabuto;}
 if(r.bones.size<3)return false;
 if(r.id===25||r.id===16)return true;
 if(r.articulation?.arms.length>=2)return true;
 const v=Object.fromEntries(['headX','headY','headZ','tail','spineX','spineY','ear','armL','armR','elbowL','elbowR','lift','lean','roll','breath'].map(k=>[k,.2]));
 const ranges=new Map();
 for(const mode of ['idle','move','attack','hit','guard','dodge'])for(const t of [.1,.45,.8]){
  const pose=skeletalPose(r.id,mode,v,{time:t,age:t,move:mode==='move'?.8:0,phase:t},{ap:t,hitProgress:t,dodgeProgress:t});
  const angles=new Map();
  for(const [name,axis,angle] of pose.bones){if(!r.bones.has(name.toLowerCase()))continue;const key=name.toLowerCase()+':'+axis;angles.set(key,(angles.get(key)||0)+angle);}
  for(const [key,value] of angles){const range=ranges.get(key)||[0,0];range[0]=Math.min(range[0],value);range[1]=Math.max(range[1],value);ranges.set(key,range);}
 }
 return new Set([...ranges].filter(([,range])=>range[1]-range[0]>.05).map(([key])=>key.split(':')[0])).size>=2;
}
function hasAnimatedRig(r){if(r.final||r.pikachu351||r.stadium||r.charizard||r.mewtwo||r.charmander||r.marill||r.eevee||r.dratini||r.ditto||r.larvitar||r.pachirisu||r.tyranitar||r.lucario||r.mimikyu)return true;if(strictRig(r))return true;r.adaptive=attachFallback(r,r.clips,T,anatomy(r.id));return !!r.adaptive;}
export {rigFor,pose,settle,clamp01,hasAnimatedRig};