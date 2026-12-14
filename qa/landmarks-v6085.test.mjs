import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Scene,Matrix4} from 'three';
import {landmarkPlan6085,createLandmarks6085} from '../pokemon-arena/battle/landmarks-v6085.mjs';
import {scenes} from '../pokemon-arena/battle/cinematic-stage-v214.mjs';
test('unique landmarks on all arenas, with protected battle lane and bounded geometry',()=>{
 const kinds=new Set();
 for(let i=0;i<scenes.length;i++){
  const p=landmarkPlan6085(i);kinds.add(p.kind);assert.equal(p.id,i);assert.deepEqual(p,landmarkPlan6085(i));
  assert.ok(p.items.length>=16&&p.items.length<=100);assert.ok(p.items.some(q=>q.far));assert.ok(p.items.some(q=>!q.far));
  for(const q of p.items){assert.ok([q.x,q.y,q.z,q.w,q.h,q.d,q.ry,q.rz,q.rx||0].every(Number.isFinite));assert.ok(q.w>0&&q.h>0&&q.d>0);assert.ok(Math.abs(q.x)-Math.max(q.w,q.d)>5.5);}
 }
 assert.equal(kinds.size,19);assert.deepEqual(landmarkPlan6085(-1),landmarkPlan6085(0));
});
test('all landmark sets hide obstructing instances, reduce distant batches and restore after photo or quality changes',()=>{
 for(let i=0;i<19;i++){
  const scene=new Scene(),layer=createLandmarks6085(scene,i),m=new Matrix4(),batch=layer.root.children[0];
  const count=()=>layer.root.children.filter(x=>x.visible).reduce((a,b)=>a+b.count,0),full=count();
  batch.getMatrixAt(0,m);const original=m.toArray(),[x,y,z]=original.slice(12,15);
  layer.clearSight([x-3,y,z],[[x+3,y,z]]);batch.getMatrixAt(0,m);assert.equal(m.elements[0],0);
  layer.clearSight([0,5,0],[]);batch.getMatrixAt(0,m);assert.deepEqual(m.toArray(),original);
  layer.setQuality(true);assert.ok(count()<full);layer.setQuality(false);assert.equal(count(),full);
  layer.clearSight([0,5,0],[],true);assert.equal(layer.root.visible,false);layer.clearSight([0,5,0],[],false);assert.equal(layer.root.visible,true);
  layer.dispose();layer.dispose();assert.equal(layer.root.parent,null);
 }
});
