import test from 'node:test';
import assert from 'node:assert/strict';
import {gait724,rivalPhase724} from '../pokemon-arena/battle/motion-transition-v724.mjs';
import {createPoseBlend391,blendPose391} from '../pokemon-arena/battle/pose-transition-v391.mjs';
test('locomotion cadence converges consistently at 30, 60 and 120 fps',()=>{
 const values=[];
 for(const fps of [30,60,120]){
  const s={};gait724(s,{mode:'run',reset:true});
  for(let i=0;i<fps;i++)gait724(s,{mode:'run',speed:3.3,height:1,dt:1/fps});
  assert.ok(s.rate>1&&s.rate<=1.45);values.push(s.rate);
 }
 assert.ok(Math.max(...values)-Math.min(...values)<1e-8);
});
test('cadence freezes on pause and resets for switches and discontinuities',()=>{
 const s={rate:1.3};assert.equal(gait724(s,{mode:'run',dt:0}),1.3);
 assert.equal(gait724(s,{mode:'run',dt:.016,reset:true}),1);
 s.rate=1.3;assert.equal(gait724(s,{mode:'run',distance:1,dt:.016}),1);
 s.rate=1.3;assert.equal(gait724(s,{mode:'hit',dt:.016}),1);
});
test('different species have bounded visual cadence without changing combat',()=>{
 const a={rate:1},b={rate:1};
 for(let i=0;i<60;i++){
  gait724(a,{mode:'run',speed:2.5,height:1,tempo:.85,dt:1/60});
  gait724(b,{mode:'run',speed:2.5,height:1,tempo:1.15,dt:1/60});
 }
 assert.ok(a.rate<b.rate&&a.rate>=.35&&b.rate<=1.45);
});
test('rival native clip is continuous at wind and launch boundaries',()=>{
 for(const kind of ['melee','quick','ranged','power']){
  const launch=.3,peak=kind==='melee'?.54:.42;
  assert.equal(rivalPhase724({mode:'wind',kind,wind:1}),.24);
  assert.equal(rivalPhase724({mode:'strike',kind,strike:0,launch}),.24);
  assert.equal(rivalPhase724({mode:'strike',kind,strike:launch,launch}),peak);
  assert.equal(rivalPhase724({mode:'strike',kind,strike:1,launch}),1);
 }
});
test('repeated hit blends from current visible body, not the initial clip pose',()=>{
 const s=createPoseBlend391([]);
 blendPose391(s,'hit|clip','hit',.016,{hitProgress:.65},{lean:.3,roll:.1,lift:.1});
 const out=blendPose391(s,'hit|clip','hit',.016,{hitProgress:.01},{lean:0,roll:0,lift:0});
 assert.ok(s.duration>0&&out.lean>0&&out.lean<.3);
 for(let i=0;i<8;i++)blendPose391(s,'hit|clip','hit',.016,{hitProgress:.1+i*.1},{lean:0,roll:0,lift:0});
 assert.equal(s.body.lean,0);
});
