import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {terrain6081} from '../pokemon-arena/battle/terrain-v6081.mjs';
import {createHDStage} from '../pokemon-arena/battle/stage-v37.mjs';
import {createLivingWorld490} from '../pokemon-arena/battle/living-world-v490.mjs';
test('terrain shaders attach to standard material, pause and reduce motion',()=>{
 const keys=new Set();
 for(const kind of 'forest cave volcano lake ruins city snow swamp dojo lab desert castle sky power garden'.split(' ')){
  const mat=new T.MeshStandardMaterial(),step=terrain6081(mat,kind,false),s={...T.ShaderLib.standard,uniforms:{}};
  mat.onBeforeCompile(s);keys.add(mat.customProgramCacheKey());
  assert.match(s.fragmentShader,/diffuseColor.rgb\*=mix/);assert.match(s.vertexShader,/world6081=/);
  step(.04,false,false);step(.05,true,true);assert.equal(s.uniforms.uStageClock.value,.04);assert.equal(s.uniforms.uStageGain.value,.44);
 }
 assert.equal(keys.size,7);
});
test('forest waterfall, adaptive visibility, blocked attacks and water ripples',()=>{
 const prev=globalThis.document;
 const ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 try{
  const scene=new T.Scene(),stage=createHDStage(scene,{capabilities:{getMaxAnisotropy:()=>4}},false);
  assert.ok(stage.ground.material.map);stage.update(.016,false,false);
  const spray=scene.children[0].children.find(o=>o.isInstancedMesh&&o.count===40&&o.material.opacity===.46);
  assert.ok(spray.visible);const old=spray.instanceMatrix.array.slice();stage.update(.016,false,false);assert.notDeepEqual(spray.instanceMatrix.array,old);
  stage.update(.016,true,false);assert.ok(!spray.visible);stage.update(.016,false,true);assert.ok(!spray.visible);
  for(const kind of ['forest','lake']){
   const sc=new T.Scene(),world=createLivingWorld490(sc,kind),rings=()=>sc.children.filter(o=>o.visible&&o.geometry?.type==='RingGeometry').length;
   for(const blocked of [true,false]){
    world.step({dt:.016,effects:{fx:[{actual:true,x:0,z:0,t:.01,blocked}]}});assert.equal(rings(),!blocked&&kind==='lake'?1:0);
   }
   world.dispose();assert.equal(sc.children.length,0);
  }
 }finally{globalThis.document=prev}
});
