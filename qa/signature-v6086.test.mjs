import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../pokemon-arena/battle/roster-v316.js';
import {signatureIds6086,signatureProfile6086,signatureFrame6086,signaturePose6086} from '../pokemon-arena/battle/signature-v6086.mjs';
import {root607} from '../pokemon-arena/battle/animation-engine-v607.mjs';
const ids=globalThis.ArenaRoster316.ids;
const zero={lean:0,roll:0,lift:0};
const m={height:1.4,kind:'rush',ap:.54,hitProgress:.2,dodgeProgress:.5,speed:4,forward:1,side:1};
test('65 curated Pokemon all have unique explicit profiles',()=>{
 assert.equal(ids.length,65);assert.deepEqual([...signatureIds6086].sort((a,b)=>a-b),[...ids].sort((a,b)=>a-b));
 const styles=new Set(),profiles=new Set();
 for(const id of ids){const p=signatureProfile6086(id);styles.add(p.style);profiles.add(JSON.stringify([p.style,p.tempo,p.mass,p.agility]));assert.ok(p.mass>0&&p.tempo>0&&p.agility>0);}
 assert.ok(styles.size>=20);assert.equal(profiles.size,65);assert.equal(signatureProfile6086(-1),null);
});
test('all modes at 30, 60 and 120 fps are finite, bounded, and preserve native pose fields',()=>{
 for(const id of ids)for(const mode of ['idle','guard','run','attack','wind','strike','rush','hit','dodge','intro','win','faint','ko','lose'])for(const fps of [30,60,120]){
  const state={},root={},base={lean:.02,roll:.01,lift:.01,breath:.123};
  for(let n=0;n<fps;n++){
   const u=n/(fps-1),args={...m,reset:n===0,ap:u,hitProgress:u,dodgeProgress:u};
   const pose=signaturePose6086(base,state,id,mode,1/fps,args);
   assert.ok(Number.isFinite(pose.lean)&&Number.isFinite(pose.roll)&&Number.isFinite(pose.lift));assert.equal(pose.breath,.123);
   assert.ok(Math.abs(pose.lean-base.lean)<.20&&Math.abs(pose.roll-base.roll)<.20&&pose.lift>=0&&pose.lift<.18);
   const filtered=root607(root,pose,mode,1/fps,{reset:n===0,height:1.4,scene:mode==='intro'||mode==='win'});
   assert.ok(Object.values(filtered).every(Number.isFinite));
  }
  assert.deepEqual(base,{lean:.02,roll:.01,lift:.01,breath:.123});
 }
});
test('pause, reduced motion, capture, knockouts and reset do not add invalid motion',()=>{
 for(const id of ids){
  const s={},a=signatureFrame6086(s,id,'idle',.05,m),b=signatureFrame6086(s,id,'idle',0,m);assert.deepEqual(a,b);
  assert.deepEqual(signatureFrame6086(s,id,'attack',.1,m,{reduced:true}),zero);
  assert.deepEqual(signatureFrame6086(s,id,'attack',.1,m,{capture:true}),zero);
  for(const mode of ['faint','ko','lose'])assert.deepEqual(signatureFrame6086(s,id,mode,.1,m),zero);
  assert.deepEqual(signatureFrame6086(s,id,'idle',.05,{...m,reset:true}),signatureFrame6086({},id,'idle',.05,m));
  assert.deepEqual(signatureFrame6086({},id,'attack',.01,{...m,ap:0}),zero);
  const end=signatureFrame6086({},id,'attack',.01,{...m,ap:1});assert.ok(Object.values(end).every(v=>Math.abs(v)<1e-8));
 }
 assert.deepEqual(signatureFrame6086({},-1,'attack',.1,m),zero);
});
test('attack styles distinguish heavy, psychic, wing, horn and blade presentation at the same combat phase',()=>{
 const frames=[383,150,6,128,937,959,25,68,132].map(id=>JSON.stringify(signatureFrame6086({},id,'attack',.016,m)));
 assert.equal(new Set(frames).size,frames.length);
 assert.ok(signatureFrame6086({},128,'attack',.016,m).lean>signatureFrame6086({},150,'attack',.016,m).lean);
});
