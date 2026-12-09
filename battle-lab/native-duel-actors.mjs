import * as T from 'three';
import {mapClips,missingRoles,roleFor,clipProgress} from './native-clip-map.mjs';
function normalizeClip(clip,model){
 const c=clip.clone(); // Keep skeletal channels, facial morphs and vertical motion.
 // Remove horizontal translation only from explicit model/root-motion nodes.
 for(const track of c.tracks){if(!track.name.endsWith('.position'))continue;const name=track.name.slice(0,-9),node=model.getObjectByName(name);if(!node)continue;if(!(/^(root|rootmotion|root_motion|origin|armature|motion|scene)$/i.test(name)||node===model||node.parent===model&&!node.isBone))continue;const stride=track.getValueSize();if(stride!==3)continue;const x=track.values[0],z=track.values[2];for(let i=0;i<track.values.length;i+=3){track.values[i]=x;track.values[i+2]=z;}}
 return c;
}
export function makeNativeActor(gltf,side,height){
 const root=new T.Group(),orient=new T.Group(),holder=new T.Group(),model=gltf.scene;root.add(holder);holder.add(orient);orient.add(model);root.updateMatrixWorld(true);
 const clips=gltf.animations.filter(c=>Number.isFinite(c.duration)&&c.duration>0&&c.tracks.length).map(c=>normalizeClip(c,model));const map=mapClips(clips);const actor={root,holder,orient,model,clips,map,side,height,mixer:new T.AnimationMixer(model),action:null,role:'',age:0,yawOffset:0,pitchOffset:0};
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 fitActor(actor);return actor;
}
export function fitActor(a){
 a.holder.scale.setScalar(1);a.orient.position.set(0,0,0);a.orient.rotation.set(a.pitchOffset,a.yawOffset,0,'YXZ');a.root.updateMatrixWorld(true);
 const box=new T.Box3().setFromObject(a.orient,true),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());if(!Number.isFinite(size.y)||size.y<.0001)throw Error('Modelo sem geometria válida');
 // Box is in world coordinates: transform center and floor into holder space.
 const mid=a.holder.worldToLocal(new T.Vector3(center.x,box.min.y,center.z));a.orient.position.copy(mid.negate());a.holder.scale.setScalar(a.height/size.y);a.root.updateMatrixWorld(true);
}
export function actorReady(a){return !!a&&missingRoles(a.map,a.side).length===0;}
export function setRole(a,role,index){if(!a||!Object.hasOwn(a.map,role))return;a.map[role]=Number.isInteger(index)&&index>=0&&index<a.clips.length?index:-1;a.role='';}
export function animateNative(a,act,dt,x,z,yaw){
 const requested=roleFor(act.mode),role=a.map[requested]>=0?requested:'idle',index=a.map[role],clip=a.clips[index];
 a.root.position.set(x,0,z);a.root.rotation.set(0,yaw,0);
 if(!clip)return;
 const sync=!['idle','walk','run','win','faint'].includes(role);
 if(a.role!==role||a.index!==index){const prev=a.action,next=a.mixer.clipAction(clip);if(prev&&prev!==next)prev.fadeOut(.12);next.reset().setEffectiveWeight(1).setEffectiveTimeScale(sync?0:1).setLoop(role==='faint'||sync?T.LoopOnce:T.LoopRepeat,role==='faint'||sync?1:Infinity);next.clampWhenFinished=role==='faint'||sync;next.fadeIn(prev&&prev!==next?.12:0).play();a.action=next;a.role=role;a.index=index;a.age=0;}
 a.age+=dt;if(sync){a.action.enabled=true;a.action.paused=false;a.action.time=clipProgress(role,act.u,a.age,clip.duration);}a.mixer.update(dt);
 // End fading actions to avoid residual influence when cycling clips.
 for(const other of a.clips){const action=a.mixer.existingAction(other);if(action&&action!==a.action&&action.getEffectiveWeight()<.001)action.stop();}
 a.root.updateMatrixWorld(true);
}
export function disposeActor(a){if(!a)return;a.mixer.stopAllAction();a.mixer.uncacheRoot(a.model);const geos=new Set(),mats=new Set(),textures=new Set();a.root.traverse(o=>{if(o.geometry)geos.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});for(const x of textures)x.dispose();for(const x of mats)x.dispose();for(const x of geos)x.dispose();}
