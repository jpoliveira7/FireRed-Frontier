import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {depthProfile6087,contactShadow6087,createDepth6087} from '../pokemon-arena/battle/depth-v6087.mjs';
import {lightingProfile6087} from '../pokemon-arena/battle/lighting-v6087.mjs';
test('all nineteen arenas have bounded haze and directional shadows',()=>{
 const kinds=new Set();
 for(let i=0;i<19;i++){const p=depthProfile6087(i);kinds.add(p.kind);assert.equal(p.id,i);for(const k of ['haze','fog','ray'])assert.ok(p[k]>0&&p[k]<=.2);
  const sun=lightingProfile6087(i).sun;
  for(const low of [false,true]){const a=contactShadow6087(0,1,sun,low),b=contactShadow6087(1,1,sun,low);assert.ok(b.width>a.width&&b.depth>a.depth&&b.opacity<a.opacity);assert.equal(Math.abs(a.offsetX),0);assert.ok(b.offsetX*sun[0]<=0&&b.offsetZ*sun[2]<=0);}
 }
 assert.equal(kinds.size,19);assert.deepEqual(depthProfile6087(-1),depthProfile6087(0));
});
test('atmosphere has fixed draw budget, stable orientation, pause and visibility controls',()=>{
 for(let i=0;i<19;i++){const scene=new T.Scene(),camera=new T.PerspectiveCamera(),layer=createDepth6087(scene,i);assert.deepEqual(layer.stats,{haze:4,rays:2});
  layer.step({dt:.016,cam:camera});const mesh=layer.root.children[4],q=mesh.quaternion.clone();
  for(let n=0;n<60;n++)layer.step({dt:.016,cam:camera});
  assert.ok(mesh.quaternion.angleTo(q)<1e-7);
  layer.step({dt:0,cam:camera});const t=mesh.material.uniforms.uTime.value;layer.step({dt:0,cam:camera});assert.equal(mesh.material.uniforms.uTime.value,t);
  for(const flags of [{adaptive:true},{quiet:true},{cut:true},{customPhoto:true}]){layer.step({dt:.016,...flags});assert.equal(layer.root.visible,false);}
  layer.step({dt:.016});assert.equal(layer.root.visible,true);layer.dispose();layer.dispose();assert.equal(scene.children.length,0);
 }
});
test('low quality avoids atmospheric meshes and exponential fog does not accumulate',()=>{
 const scene=new T.Scene();scene.fog=new T.FogExp2(0xaaaaaa,.02);
 const layer=createDepth6087(scene,4,true);assert.equal(layer.root.children.length,0);
 layer.step({dt:.1});const density=scene.fog.density;for(let i=0;i<100;i++)layer.step({dt:.1});assert.equal(scene.fog.density,density);assert.ok(density>.02);
 layer.step({customPhoto:true});assert.equal(scene.fog.density,.02);layer.dispose();assert.equal(scene.fog.density,.02);
});
