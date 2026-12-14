import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {reflectionProfile6087,reflectionProbe6087,attachReflections6087} from '../pokemon-arena/battle/reflections-v6087.mjs';
test('all 19 environments have unique bounded deterministic reflection probes',()=>{
 const keys=new Set(),palettes=new Set();
 for(let i=0;i<19;i++){const p=reflectionProfile6087(i);keys.add(p.kind);assert.equal(p.id,i);assert.ok(p.strength>=.18&&p.strength<=.55);
  const a=reflectionProbe6087(i),b=reflectionProbe6087(i);assert.equal(a.image.data.length,128*64*4);assert.deepEqual(a.image.data,b.image.data);
  assert.equal(a.mapping,T.EquirectangularReflectionMapping);assert.equal(a.colorSpace,T.SRGBColorSpace);
  assert.ok(a.image.data.every((v,n)=>n%4!==3||v===255));palettes.add(a.image.data.join(','));a.dispose();b.dispose();
 }
 assert.equal(keys.size,19);assert.equal(palettes.size,19);assert.deepEqual(reflectionProfile6087(-1),reflectionProfile6087(0));
});
test('reflections share one texture, select scenery materials and restore originals',()=>{
 const scene=new T.Group(),geo=new T.BoxGeometry(),ground=new T.Mesh(geo,new T.MeshStandardMaterial({envMapIntensity:.7})),water=new T.MeshStandardMaterial({roughness:.2}),metal=new T.MeshStandardMaterial({metalness:.6}),crystal=new T.MeshStandardMaterial({emissive:0x88ccff,emissiveIntensity:.5}),stone=new T.MeshStandardMaterial({roughness:.95});
 for(const m of [water,metal,crystal,stone])scene.add(new T.Mesh(geo,m));
 const layer=attachReflections6087(16,{ground,water:[water],roots:[scene]});
 assert.equal(layer.stats.materials,4);assert.equal(layer.stats.probe,true);assert.equal(stone.envMap,null);
 for(const m of [ground.material,water,metal,crystal])assert.equal(m.envMap,layer.texture);
 const original=water.envMapIntensity;layer.step({adaptive:true});assert.equal(water.envMapIntensity,original*.5);
 layer.step({customPhoto:true});assert.equal(water.envMapIntensity,0);
 layer.step();assert.equal(water.envMapIntensity,original);layer.dispose();layer.dispose();
 assert.equal(ground.material.envMapIntensity,.7);assert.equal(water.envMap,null);assert.equal(crystal.envMap,null);geo.dispose();
});
test('low quality skips probe and does not change materials',()=>{
 const ground=new T.Mesh(new T.PlaneGeometry(),new T.MeshStandardMaterial()),layer=attachReflections6087(4,{ground,low:true});
 assert.equal(layer.stats.materials,0);assert.equal(layer.stats.probe,false);assert.equal(ground.material.envMap,null);layer.step();layer.dispose();
});
