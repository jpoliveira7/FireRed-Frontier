import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Scene} from 'three';
import {directCamera,createDirector} from '../pokemon-arena/battle/camera-v36.mjs';
import {createElementStage} from '../pokemon-arena/battle/element-stage-v608.mjs';
import {createProjectile,stepProjectile} from '../pokemon-arena/battle/rules-v31.mjs';
const frame=()=>({aspect:393/852,player:{x:0,z:3},enemy:{x:0,z:-3},playerHeight:.7,enemyHeight:.4,playerWidth:.7,enemyWidth:.5,active:{t:.6,dur:1.2,kind:'super',type:'fire',launched:false},projectiles:[],time:1,fx:[]});
test('charge, flight, contact and recovery stay finite',()=>{
 for(const aspect of [.42,.5,.75,1,1.8]){
  const s=frame(),d=createDirector();s.aspect=aspect;
  function check(shot){const v=directCamera(d,s,1/60);assert.equal(v.shot,shot);assert.ok([...v.target,...v.camera].every(Number.isFinite));return v}
  check('detail-charge');s.active.launched=true;
  const p=createProjectile(s.active,s.player,s.enemy);s.projectiles.push(p);
  while(stepProjectile(p,s.enemy,1/60)==='flying'){const v=check('detail-flight');assert.ok(Math.abs(v.target[2]-p.z)<.4)}
  s.active.hit=true;s.projectiles=[];s.fx=[{actual:true,t:.05,kind:'super'}];check('detail-hit');
  s.active=null;s.fx=[];check('battle');
 }
});
test('element effects stay bounded and clear on reset, pause and reduced motion',()=>{
 for(const low of [true,false])for(const type of 'fire water grass electric fighting ice rock ground dragon steel dark fairy flying poison normal ghost psychic bug'.split(' ')){
  const s=frame(),scene=new Scene(),stage=createElementStage(scene),[mesh,light,...marks]=scene.children;
  s.active.type=type;s.active.launched=true;s.projectiles=[createProjectile(s.active,s.player,s.enemy)];
  stage.draw(s,low,1,.016);assert.ok(mesh.count>0&&mesh.count<=128);assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
  s.active=null;s.projectiles=[];s.fx=[{actual:true,t:.01,type,kind:'super',x:0,z:0}];stage.draw(s,low,1,.016);assert.ok(marks.some(m=>m.visible));
  for(let i=0;i<150;i++)stage.draw(s,low,1,0);
  assert.ok(marks.some(m=>m.visible));s.fx=[];for(let i=0;i<150;i++)stage.draw(s,low,1,.016);
  assert.ok(!marks.some(m=>m.visible));s.fx=[{actual:true,t:0,type,x:1,z:0,blocked:true}];stage.draw(s,low,1,.016);assert.equal(mesh.count,0);
  s.reduceMotion=true;stage.draw(s,low,2,.016);assert.equal(light.intensity,0);assert.ok(!marks.some(m=>m.visible));
 }
});
