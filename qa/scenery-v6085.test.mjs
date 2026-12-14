import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Scene,Matrix4} from 'three';
import {sceneryPlan,createScenery6085} from '../pokemon-arena/battle/scenery-v6085.mjs';
import {scenes} from '../pokemon-arena/battle/cinematic-stage-v214.mjs';
test('all 19 arenas have distinct deterministic layouts and bounded mobile detail',()=>{
 assert.equal(scenes.length,19);
 const kinds=new Set();
 for(let i=0;i<scenes.length;i++){
  const full=sceneryPlan(i),lite=sceneryPlan(i,true);
  kinds.add(full.kind);assert.equal(full.id,i);assert.deepEqual(sceneryPlan(i),full);
  assert.ok(lite.items.length>0&&lite.items.length<full.items.length&&full.items.length<=224);
  for(const p of full.items){assert.ok(Math.abs(p.x)-p.sx>=5.5);assert.ok([p.x,p.y,p.z,p.sx,p.sy,p.sz,p.ry,p.tilt].every(Number.isFinite));}
 }
 assert.equal(kinds.size,19);assert.deepEqual(sceneryPlan(-1),sceneryPlan(0));assert.deepEqual(sceneryPlan(19),sceneryPlan(0));
});
test('instancing and obstruction recovery, custom panorama compatibility',()=>{
 for(let i=0;i<19;i++){
  const scene=new Scene(),layer=createScenery6085(scene,i,true);
  assert.equal(layer.root.parent,scene);assert.ok(layer.stats.batches<=layer.stats.instances);
  const mesh=layer.root.children[0],matrix=new Matrix4();mesh.getMatrixAt(0,matrix);
  const original=matrix.toArray(),x=matrix.elements[12],y=matrix.elements[13],z=matrix.elements[14];
  layer.clearSight([x-2,y,z],[ [x+2,y,z] ]);mesh.getMatrixAt(0,matrix);assert.equal(matrix.elements[0],0);
  layer.clearSight([0,5,0],[]);mesh.getMatrixAt(0,matrix);assert.deepEqual(matrix.toArray(),original);
  layer.clearSight([0,5,0],[],true);assert.equal(layer.root.visible,false);
  layer.clearSight([0,5,0],[],false);assert.equal(layer.root.visible,true);
 }
});
