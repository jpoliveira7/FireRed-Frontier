import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MeshStandardMaterial,ShaderLib,Scene} from 'three';
import {surfaceProfile6085,attachSurface6085} from '../pokemon-arena/battle/surface-v6085.mjs';
import {terrain6081} from '../pokemon-arena/battle/terrain-v6081.mjs';
import {createScenery6085} from '../pokemon-arena/battle/scenery-v6085.mjs';
import {scenes} from '../pokemon-arena/battle/cinematic-stage-v214.mjs';
test('every arena has its own surface profile and shader program',()=>{
 const keys=new Set();
 for(let i=0;i<scenes.length;i++){
  const p=surfaceProfile6085(i),m=new MeshStandardMaterial(),prior=terrain6081(m,scenes[i][1],false),step=attachSurface6085(m,i);
  step();assert.equal(m.roughness,p.roughness);assert.equal(m.metalness,p.metalness);keys.add(m.customProgramCacheKey());
  const sh={...ShaderLib.standard,uniforms:{}};m.onBeforeCompile(sh);
  assert.ok(sh.vertexShader.includes('world6085=(modelMatrix*vec4(position,1.)).xz'));
  assert.ok(sh.fragmentShader.includes('vec2 d6085=detail6085(world6085)'));
  assert.ok(sh.fragmentShader.includes('roughnessFactor=clamp'));
  if(sh.uniforms.uHeat6084){prior(.02,false,false,{type:'fire',x:0,z:0,t:.1});assert.ok(sh.uniforms.uHeat6084.value.w>0);}
  step(true);assert.equal(sh.uniforms.uDetail6085.value,.4);
  step(false,true);assert.equal(sh.uniforms.uDetail6085.value,0);assert.equal(m.roughness,1);assert.equal(m.metalness,0);
  m.dispose();
 }
 assert.equal(keys.size,19);assert.deepEqual(surfaceProfile6085(-1),surfaceProfile6085(0));
});
test('lite mode retains material identity without new fragment work',()=>{
 const m=new MeshStandardMaterial(),original=m.onBeforeCompile,step=attachSurface6085(m,4,true);step(true);
 assert.equal(m.onBeforeCompile,original);assert.equal(m.roughness,surfaceProfile6085(4).roughness);m.dispose();
});
test('adaptive scenery restores full geometry budget',()=>{
 for(let i=0;i<19;i++){const layer=createScenery6085(new Scene(),i),count=()=>layer.root.children.reduce((n,m)=>n+m.count,0),full=count();layer.setQuality(true);assert.ok(count()<full);layer.setQuality(false);assert.equal(count(),full);}
});
