import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Scene,MeshStandardMaterial,ShaderLib} from 'three';
import {koShot,koDelta,cameraKO,forceScale,shockAt,createImpactMesh} from '../pokemon-arena/battle/impact-v6084.mjs';
import {sequence,advanceSequence,presentation} from '../pokemon-arena/battle/presentation-v29.mjs';
import {terrain6081} from '../pokemon-arena/battle/terrain-v6081.mjs';
import {createElementStage} from '../pokemon-arena/battle/element-stage-v608.mjs';
test('KO camera moves, animation slows then recovers without changing simulation time',()=>{
 for(const fps of [30,60,120]){
  const q=sequence('ko',1);let sum=0;
  for(let i=1;i<=Math.round(fps*q.duration);i++){
   advanceSequence(q,1/fps);const before=q.t,dt=koDelta(q,1/fps,false);
   if(i===1)assert.ok(dt<.5/fps);sum+=dt;assert.ok(dt>0);
   const v=koShot(q,false),shot=presentation(v,{x:0,z:3},{x:0,z:-3});
   assert.notDeepEqual(cameraKO(shot,false).camera,shot.camera);assert.equal(q.t,before);
   assert.equal(cameraKO(shot,true),shot);assert.equal(koDelta(q,1/fps,true),1/fps);
   assert.ok(Math.abs(v.t-sum)<1e-8);
  }
  assert.ok(Math.abs(sum-q.duration)<1e-8);
 }
});
test('bounded geometry, six contact types, pause and scene reset',()=>{
 for(const type of ['fire','electric','water','ice','ground','rock'])for(const low of [false,true]){
  const sc=new Scene(),burst=createImpactMesh(sc),g=burst.mesh.geometry;
  let peak=0;
  for(let i=0;i<80;i++){
   burst.draw(Array.from({length:4},()=>({age:i/60,size:1.75,type,mesh:{position:{x:1,z:0}}})),low);
   peak=Math.max(peak,g.drawRange.count);assert.ok(g.drawRange.count<4095);
   assert.ok(g.attributes.position.array.every(Number.isFinite));
  }
  assert.ok(peak>0&&!burst.mesh.visible);
 }
 const sc=new Scene(),stage=createElementStage(sc),s={player:{x:1,z:0},enemy:{x:2,z:1},fx:[{actual:true,x:1,z:2,type:'fire',t:.1}]};
 const mesh=sc.getObjectByName('element-contact');stage.draw(s,false,1,0);assert.ok(mesh.visible);
 const pos=mesh.geometry.attributes.position.array.slice();stage.draw(s,false,1,0);assert.deepEqual(mesh.geometry.attributes.position.array,pos);
 stage.draw({...s,reduceMotion:true},false,1,.016);assert.ok(!mesh.visible);
 stage.draw({...s,fx:[]},false,2,.016);assert.ok(!mesh.visible);
});
test('power and selective heat response',()=>{
 const f={type:'fire',t:.1,actual:true,loss:12,maxHP:100,x:0,z:1};
 assert.ok(forceScale({...f,loss:36})>forceScale(f));
 assert.equal(shockAt({fx:[{...f,blocked:true}]}),null);
 assert.equal(shockAt({fx:[f]}),f);
 const m=new MeshStandardMaterial(),step=terrain6081(m,'forest',false),shader={...ShaderLib.standard,uniforms:{}};
 m.onBeforeCompile(shader);step(.01,false,false,f);assert.ok(shader.uniforms.uHeat6084.value.w>0);step(.01,false,true,f);assert.equal(shader.uniforms.uHeat6084.value.w,0);
});
