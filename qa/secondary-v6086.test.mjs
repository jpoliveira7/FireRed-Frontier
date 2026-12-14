import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {signatureIds6086} from '../pokemon-arena/battle/signature-v6086.mjs';
import {secondaryFrame6086,attachSecondary6086} from '../pokemon-arena/battle/secondary-v6086.mjs';
const m={ap:.42,kind:'shot',height:1.4,speed:3,hitProgress:.2,dodgeProgress:.5};
const zero={head:0,tail:0,ear:0,wing:0,blink:0};
test('65 Pokemon have bounded secondary motion at 30, 60 and 120 fps',()=>{
 for(const id of signatureIds6086)for(const fps of [30,60,120]){
  const state={};
  for(const mode of ['idle','guard','run','wind','attack','strike','hit','dodge','intro','win','ko']){
   for(let i=0;i<fps;i++){
    const u=i/(fps-1),q=secondaryFrame6086(state,id,mode,1/fps,{...m,ap:u,hitProgress:u,dodgeProgress:u});
    for(const [k,v] of Object.entries(q))assert.ok(Number.isFinite(v)&&Math.abs(v)<=(k==='blink'?1:.15));
   }
  }
  assert.deepEqual(secondaryFrame6086(state,id,'ko',.01,m),zero);
 }
});
test('attack recovery decays, pause freezes and reset clears prior motion',()=>{
 for(const id of signatureIds6086){
  const state={};for(let i=0;i<10;i++)secondaryFrame6086(state,id,'attack',1/60,m);
  const a=secondaryFrame6086(state,id,'attack',0,m);assert.deepEqual(a,secondaryFrame6086(state,id,'attack',0,{...m,ap:.9}));
  const begin=secondaryFrame6086(state,id,'attack',1/60,{...m,ap:1});
  let end;for(let i=0;i<30;i++)end=secondaryFrame6086(state,id,'attack',1/60,{...m,ap:1});
  assert.ok(Math.abs(end.head)+Math.abs(end.tail)+Math.abs(end.ear)+Math.abs(end.wing)<.0001);
  assert.ok(Object.values(begin).every(Number.isFinite));
  assert.deepEqual(secondaryFrame6086(state,id,'attack',.1,m,{reduced:true}),zero);
  assert.deepEqual(secondaryFrame6086(state,id,'attack',.1,m,{capture:true}),zero);
  assert.deepEqual(secondaryFrame6086(state,id,'idle',.01,{...m,reset:true}),secondaryFrame6086({},id,'idle',.01,m));
 }
});
function rig(clips=[]){
 const root=new T.Group(),bones=new Map();
 for(const n of ['head','tail1','lear1','rear1']){const b=new T.Bone();b.name=n;root.add(b);bones.set(n,b);}
 const o={morphTargetInfluences:[.12]};return {id:25,root,bones,face:[{o,index:0}],clips};
}
test('additive bone layer restores the exact native pose, with no accumulation',()=>{
 const r=rig(),layer=attachSecondary6086(r,T);
 assert.equal(layer.stats.bones,4);assert.equal(layer.stats.face,1);
 const b=r.bones.get('head');b.rotation.set(.2,.3,.1);const original=b.quaternion.clone();
 for(let n=0;n<200;n++){layer.restore();assert.ok(b.quaternion.angleTo(original)<1e-7);layer.apply('attack',1/60,m,{});}
 assert.ok(b.quaternion.angleTo(original)>.001);layer.restore();assert.ok(b.quaternion.angleTo(original)<1e-7);
 layer.apply('hit',.1,m,{});assert.ok(r.face[0].o.morphTargetInfluences[0]>.12);layer.restore();assert.equal(r.face[0].o.morphTargetInfluences[0],.12);
 layer.apply('idle',.1,m,{reduced:true});assert.ok(b.quaternion.angleTo(original)<1e-7);
});
test('native morph ownership and unknown rig compatibility',()=>{
 const r=rig([{tracks:[{name:'face.morphTargetInfluences[0]'}]}]);const a=attachSecondary6086(r,T);
 assert.equal(a.stats.face,0);a.apply('hit',.1,m,{});assert.equal(r.face[0].o.morphTargetInfluences[0],.12);
 assert.equal(attachSecondary6086({...r,id:-1},T),null);
 const empty=attachSecondary6086({...r,bones:new Map(),face:[]},T);assert.equal(empty.stats.bones,0);empty.apply('attack',.1,m,{});
});
