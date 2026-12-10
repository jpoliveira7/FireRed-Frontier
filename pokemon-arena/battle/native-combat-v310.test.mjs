import assert from 'node:assert/strict';
import {findNativeClip,nativeAction,collectNativeCombat,nativeCombatPose,nativeCombatAudit} from './native-combat-v310.mjs';
const clips=[{name:'Cross Chop',duration:1},{name:'Idle',duration:2},{name:'Walk Backward',duration:1}];
assert.equal(findNativeClip(clips,'cross'),clips[0]);assert.equal(findNativeClip(clips,'guard'),null);
assert.equal(findNativeClip(clips,'back'),clips[2]);assert.equal(nativeAction('run','run',{forward:-1}),'back');assert.equal(nativeAction('run','run',{side:-.9}),'left');
const names=['a','b','c','d','e','f','g','h','i','j','k','l'];
const nodes=names.map(name=>({name,uuid:name+'-uuid',isBone:true,quaternion:{copy(q){this.value=q.value;}}}));
class Q{fromArray(a){this.value=[...a];return this;}lengthSq(){return this.value.reduce((n,x)=>n+x*x,0);}normalize(){return this;}}
const T={Quaternion:Q,PropertyBinding:{parseTrackName:name=>({nodeName:name.split('.')[0],propertyName:name.split('.')[1]})}};
const track=name=>({name:name+'.quaternion',getValueSize:()=>4,createInterpolant:()=>({evaluate:t=>[0,0,t,1]})});
const clip={name:'Cross Chop',duration:2,tracks:names.map(track)};
const bad={name:'Idle',duration:1,tracks:[track('a')]};
const r={bones:new Map(),rest:new Map(nodes.map(b=>[b,{}])),articulation:{arms:[0,2,4,6].map(i=>({arm:nodes[i],elbow:nodes[i+1]}))},legs:[8,10].map(i=>({hip:nodes[i],knee:nodes[i+1]})),clock:{age:.5}};
r.nativeCombat=collectNativeCombat(r,{traverse:f=>nodes.forEach(f)},[clip,bad],T);
assert.equal(nativeCombatPose(r,'rush','cross',{ap:.5},T),true);
assert.deepEqual(nodes[0].quaternion.value,[0,0,1,1]);
assert.equal(nativeCombatPose(r,'idle','idle',{},T),false);
assert.equal(nativeCombatAudit(r).filter(c=>c.compatible).length,1);
console.log('Native clip matching, coverage, synchronized sampling and fallback PASS');
