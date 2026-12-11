import assert from 'node:assert/strict';
import {createPoseBlend391,blendPose391,blendDuration391,strideRate391} from './pose-transition-v391.mjs';
class V{
 constructor(x){this.x=x}
 clone(){return new V(this.x)}
 copy(v){this.x=v.x;return this}
 lerp(v,t){this.x+=(v.x-this.x)*t;return this}
 slerp(v,t){return this.lerp(v,t)}
 normalize(){return this}
}
let bone={quaternion:new V(0),position:new V(0),scale:new V(1)},state=createPoseBlend391([bone]);
const sample=(x,key,mode,dt,ap=0,reset=false)=>{
 bone.quaternion.x=bone.position.x=x;
 return blendPose391(state,key,mode,dt,{ap,reset},{lean:x,lift:0,roll:0,breath:0})
};
sample(0,'Idle','idle',0,0,true);
const body=sample(1,'Run','run',.04);
assert(bone.quaternion.x>0&&bone.quaternion.x<.5);assert.equal(body.lean,bone.quaternion.x);
for(let i=0;i<5;i++)sample(1,'Run','run',.04);
assert.equal(bone.position.x,1);
sample(0,'Attack','attack',.02,.8);
assert(bone.position.x>0&&bone.position.x<1);
const previous=bone.position.x;
sample(.8,'Attack','attack',0,.03);
assert.equal(bone.position.x,previous);
sample(2,'Hit','hit',.055);
assert.equal(bone.position.x,2);
sample(4,'Idle','idle',0,0,true);assert.equal(bone.position.x,4);
assert.ok(blendDuration391('hit')<blendDuration391('run'));
assert.equal(strideRate391(2.5,'run'),1);assert.equal(strideRate391(0,'walk'),.65);assert.equal(strideRate391(100,'run'),1.6);
