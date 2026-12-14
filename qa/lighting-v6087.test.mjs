import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {lightingProfile6087,lightTargets6087,createLighting6087} from '../pokemon-arena/battle/lighting-v6087.mjs';
import {scenes} from '../pokemon-arena/battle/cinematic-stage-v214.mjs';
const effects={player:{x:1,z:2},enemy:{x:-2,z:3},playerHeight:2,enemyHeight:1.5,active:{kind:'super',type:'fire',t:.5,dur:1},fx:[{actual:true,x:0,z:0,t:.04,kind:'super',type:'electric',loss:50,maxHP:100}]};
function setup(index=0,low=false){
 const scene=new T.Scene(),renderer={shadowMap:{needsUpdate:false}},lights={sun:new T.DirectionalLight(),ambient:new T.HemisphereLight(),rim:new T.DirectionalLight(),portrait:new T.DirectionalLight()};
 for(const l of Object.values(lights))scene.add(l);
 const layer=createLighting6087(scene,renderer,lights,index,low);
 return {scene,renderer,lights,layer};
}
test('19 distinct arena lighting palettes, bounded grades and preserved shadow camera',()=>{
 const keys=new Set();
 for(let i=0;i<scenes.length;i++){
  const p=lightingProfile6087(i);keys.add(p.kind);assert.equal(p.id,i);assert.ok(p.sun.every(Number.isFinite));
  for(const k of ['key','fill','rim'])assert.ok(p[k]>=.9&&p[k]<=1.2);
  const {scene,renderer,lights,layer}=setup(i);
  assert.deepEqual(lights.sun.position.toArray(),p.sun);assert.equal(lights.ambient.color.getHex(),p.skyFill);
  assert.equal(lights.portrait.color.getHex(),p.portrait);assert.equal(renderer.shadowMap.needsUpdate,true);
  assert.ok(layer.pool.every(l=>!l.castShadow&&l.intensity===0));layer.dispose();assert.equal(scene.children.length,4);
 }
 assert.equal(keys.size,19);assert.deepEqual(lightingProfile6087(-1),lightingProfile6087(0));
});
test('elemental impact and charge targets are localized, bounded and disabled for reduced motion',()=>{
 const [hit,charge]=lightTargets6087(effects);assert.equal(hit.color,0xffdf53);assert.equal(charge.color,0xff762e);
 assert.deepEqual([hit.x,hit.z],[0,0]);assert.deepEqual([charge.x,charge.z],[1,2]);
 assert.ok(hit.power<=1.4&&charge.power<=.66);
 const weak=lightTargets6087({...effects,fx:[{...effects.fx[0],blocked:true}]})[0];assert.ok(weak.power<hit.power);
 assert.deepEqual(lightTargets6087(effects,{quiet:true}),[null,null]);assert.deepEqual(lightTargets6087(effects,{cut:true}),[null,null]);
 assert.deepEqual(lightTargets6087({fx:[{actual:true,x:NaN,z:0,t:0}]}),[null,null]);
 assert.equal(lightTargets6087({fx:[{...effects.fx[0],t:.5}]})[0],null);
});
test('fixed light pool, fade, pause, adaptive budget, duel reset and disposal',()=>{
 for(const low of [false,true])for(const fps of [30,60,120]){
  const {scene,layer}=setup(2,low),n=scene.children.length;
  for(let i=0;i<fps;i++)layer.step({dt:1/fps,effects,duelId:1});
  assert.equal(scene.children.length,n);assert.equal(layer.pool.length,low?1:2);
  assert.ok(layer.pool[0].intensity>0&&layer.pool[0].intensity<=1.4);
  const intensity=layer.pool[0].intensity;layer.step({dt:0,effects:{},duelId:1});assert.equal(layer.pool[0].intensity,intensity);
  layer.step({dt:1/fps,effects,adaptive:true,duelId:1});if(!low)assert.equal(layer.pool[1].intensity,0);
  for(let i=0;i<fps*2;i++)layer.step({dt:1/fps,effects:{},duelId:1});
  assert.ok(layer.pool.every(l=>l.intensity===0));
  layer.step({dt:1/fps,effects,duelId:1});layer.step({dt:0,effects,quiet:true,duelId:1});assert.ok(layer.pool.every(l=>l.intensity===0));
  layer.step({dt:1/fps,effects,duelId:1});layer.step({dt:0,effects:{},duelId:2});assert.ok(layer.pool.every(l=>l.intensity===0));
  layer.dispose();layer.dispose();assert.equal(scene.children.length,4);
 }
});
