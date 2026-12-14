import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Scene,PerspectiveCamera,Vector3} from 'three';
import {accentPose} from '../pokemon-arena/battle/choreography-v6082.mjs';
import {createTrails} from '../pokemon-arena/battle/ribbons-v6082.mjs';
import {createElementStage} from '../pokemon-arena/battle/element-stage-v608.mjs';
import {directCamera,createDirector} from '../pokemon-arena/battle/camera-v36.mjs';
import {createProjectile,stepProjectile} from '../pokemon-arena/battle/rules-v31.mjs';
import {root607} from '../pokemon-arena/battle/animation-engine-v607.mjs';
const catalog=JSON.parse(readFileSync(new URL('../pokemon-arena/battle/engine-v201.mjs',import.meta.url),'utf8').match(/const ultimate332=Object.freeze\((\{.*?\})\)/)[1]);
test('all catalog supers, live trajectory, visibility, pooled geometry and motion preference',()=>{
 const scene=new Scene(),trail=createTrails(scene),signatures=new Set(),poses=new Set();
 for(const [id,[name,type,signature]] of Object.entries(catalog)){
  const player={x:0,z:3},enemy={x:0,z:-3},a={kind:'super',name,type,signature,species:+id,launched:true,dur:2.8,t:1.18};
  const p=createProjectile(a,player,enemy),s={player,enemy,playerHeight:.7,enemyHeight:.4,aspect:393/852,active:a,projectiles:[p],fx:[]};
  const d=createDirector(),cam=new PerspectiveCamera(180/3.15,s.aspect,.1,80);
  const geo=trail.mesh.geometry;signatures.add(signature);
  while(stepProjectile(p,enemy,1/60)==='flying'){
   a.t+=1/60;
   const before=JSON.stringify(s),view=directCamera(d,s,1/60);
   trail.draw(s,p,0xff8822,false);
   assert.equal(view.shot,'detail-flight');assert.equal(JSON.stringify(s),before);
   assert.ok(trail.mesh.visible);assert.equal(geo.drawRange.count,432);
   cam.position.fromArray(view.camera);cam.lookAt(...view.target);cam.updateMatrixWorld();
   const v=new Vector3(p.x,.32,p.z).project(cam);assert.ok(Math.abs(v.x)<.9&&Math.abs(v.y)<.9&&Math.abs(v.z)<1);
   assert.ok(geo.attributes.position.array.every(Number.isFinite));
  }
  poses.add(geo.attributes.position.array.slice(0,18).join(','));
  trail.draw(s,p,0xff8822,true);assert.equal(geo.drawRange.count,288);
  trail.draw({...s,reduceMotion:true},p,0xff8822,false);assert.equal(trail.mesh.visible,false);
  trail.draw(s,{...p,dead:true},0xff8822,false);assert.equal(trail.mesh.visible,false);
 }
 assert.equal(signatures.size,7);assert.equal(poses.size,7);assert.equal(scene.children.length,1);
});
test('only the wheel move gets the rotating fire mesh',()=>{
 for(const [id,[name,type,signature]] of Object.entries(catalog)){
  if(type!=='fire')continue;
  const scene=new Scene(),stage=createElementStage(scene);
  stage.draw({player:{x:0,z:2},enemy:{x:0,z:-2},active:{name,type,signature,species:+id,kind:'super',t:1,dur:2.8}},false,1,.016);
  assert.equal(scene.children[0].visible,name==='Roda de Fogo');
 }
});
test('root height unchanged through attacks, combos, hit and rest, no movement during pause',()=>{
 const base=Object.freeze({lean:0,roll:0,lift:.018}),s={active:{signature:'spiral'},fx:[]};
 for(const actorSide of [0,1])for(const kind of ['shot','rush','super']){
  const state={},mode=kind==='rush'?'rush':'attack',m={kind,actorSide};
  for(let i=0;i<=100;i++){
   m.ap=i/100;const b=accentPose(base,mode,m,s,false);assert.equal(b.lift,base.lift);assert.equal(accentPose(base,mode,m,s,true),base);
   assert.ok(Math.abs(b.lean)<.15&&Math.abs(b.roll)<.12);
   const v=root607(state,b,mode,.016);assert.deepEqual(root607(state,base,mode,0),v);
  }
  assert.equal(accentPose(base,'idle',m,s,false),base);
  const event={kind:actorSide?'super':'enemy',actual:true,t:.07};
  const response=blocked=>accentPose(base,'hit',m,{fx:[{...event,blocked}]},false);
  assert.ok(response(false).lean<response(true).lean&&response(true).lean<0);
 }
 const combo={active:{strikes:[{at:.22},{at:.48},{at:.65}]}};
 for(const hit of combo.active.strikes)assert.ok(accentPose(base,'rush',{kind:'rush',ap:hit.at},combo,false).lean>0);
});
