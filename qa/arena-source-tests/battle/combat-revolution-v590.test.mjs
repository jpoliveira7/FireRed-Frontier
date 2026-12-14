import test from 'node:test';
import assert from 'node:assert/strict';
import {cameraIntent,createDirector,directCamera} from './camera-v36.mjs';
import {contact48} from './effects-v36.mjs';
import {motion440} from './combat-motion-v440.mjs';
const frame={player:{x:0,z:2},enemy:{x:0,z:-2},playerHeight:1.6,enemyHeight:1.8,aspect:.46};
test('portrait retains attack camera intent and reduced motion stays neutral',()=>{
 const idle=cameraIntent(frame,[0,-1]);
 const attack={...frame,active:{kind:'super',t:.23,dur:1,hit:false,signature:'storm',type:'electric',species:25}};
 const shot=cameraIntent(attack,[0,-1]);
 assert.equal(shot.shot,'detail-charge');assert.equal(shot.subjects.length,1);assert.equal(shot.subjects[0].z,frame.player.z);assert.equal(shot.phase,'SUPREMO');assert.notDeepEqual(shot.camera,idle.camera);
 const dir=createDirector();
 for(let i=0;i<60;i++){const out=directCamera(dir,{...attack,reduceMotion:true},1/60);assert.ok(out.camera.every(Number.isFinite));assert.equal(out.shot,'battle');}
});
test('blocked contact uses shield and no additive debris; low mode stays bounded',()=>{
 const f={actual:false,blocked:true,defender:'player',t:.1,x:0,z:0,type:'fire',kind:'basic'},s=[],l=[],r=[];
 contact48([f],true,false,'fire','water',1,1,()=>[1,2,3],s,l,r);
 assert.equal(s.length,0);assert.equal(l.length,3);assert.equal(r.length,1);assert.equal(r[0].color,0x74cfff);
 const quiet=[];contact48([f],false,true,'fire','water',1,1,()=>[1,2,3],quiet,quiet,quiet);assert.equal(quiet.length,0);
});
test('recovery is bounded and reduced motion resets additive pose',()=>{
 const state={};for(let i=0;i<20;i++)motion440(state,'rush',1/60,{ap:.6,kind:'rush'});
 const first=motion440(state,'idle',1/60);assert.ok(Object.values(first).every(Number.isFinite));
 for(let i=0;i<60;i++)motion440(state,'idle',1/60);
 assert.ok(Math.abs(state.lean)<.001);assert.deepEqual(motion440(state,'dodge',1/60,{},true),{lean:0,roll:0,lift:0});
});

test('AI keeps readable timing and avoids far melee; arena lighting respects reduced motion',async()=>{
 const {profile41,pick41}=await import('./advanced-ai-v412.mjs');
 const {atmosphere393,lighting393}=await import('./arena-atmosphere-v393.mjs');
 const p=profile41({label:'Desafio',wind:1.12,launch:.22,aim:.16,meleeChance:.45},{melee:0,ranged:0,chargeTime:0},{},{},{contact:1.3,idle:2,preferred:4.5});
 for(let i=0;i<100;i++){const a=pick41(p,8,false,()=>i/100);assert.notEqual(a.kind,'melee');assert.ok(a.wind>=.82);}
 for(const kind of ['forest','city','cave','lake','volcano']){
  const profile=atmosphere393(kind),quiet={reduceMotion:true,active:{kind:'super',t:.5,dur:1}};
  assert.deepEqual(lighting393(profile,0,quiet),lighting393(profile,10,quiet));
 }
});
