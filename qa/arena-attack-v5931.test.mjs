import test from 'node:test';
import assert from 'node:assert/strict';
import {moveVisualProfile,motion407} from '../pokemon-arena/battle/moves-v407.mjs';
import {sampleEffects} from '../pokemon-arena/battle/effects-v36.mjs';
const attacks=[['Brasa','fire','bolt','ember'],['Pulso Inicial de Fogo','fire','bolt','pulse'],['Investida de Fogo','fire','rush','firedash'],['Investida Cinética','normal','rush','dash'],['Lança-Chamas','fire','bolt','stream']];
const player={x:0,z:0},enemy={x:2,z:0};
test('named attacks keep distinct profiles and motion',()=>{
 assert.deepEqual(attacks.map(([name,type,kind])=>moveVisualProfile({name,type,kind}).family),attacks.map(a=>a[3]));
 const poses=attacks.map(([name,type,kind])=>JSON.stringify(motion407({name,type,kind},.45,'attack')));
 assert.equal(new Set(poses).size,attacks.length);
});
test('attack preparation, travel and impact are finite and distinct in HD and low',()=>{
 for(const low of [false,true])for(const phase of ['prepare','travel','impact']){
  const signatures=attacks.map(([name,type,kind])=>{
   const a={name,type,kind,t:phase==='prepare'?.35:.6,dur:1,launched:phase==='travel'&&kind==='bolt',hit:phase==='impact'};
   const state={time:.2,player,enemy,playerHeight:.8,enemyHeight:1.2,active:phase==='impact'?null:a,projectiles:phase==='travel'&&kind==='bolt'?[{...a,x:1,z:0,vx:12,vz:0}]:[],fx:phase==='impact'?[{...a,x:2,z:0,t:.15,dur:.72,actual:true}]:[]};
   const out=sampleEffects(state,low);
   assert.ok(out.sprites.length+out.lines.length+out.rings.length>0,name+' '+phase);
   const nums=[...out.sprites.flatMap(v=>[v.x,v.y,v.z,v.size,v.alpha]),...out.lines.flatMap(v=>[...v.a,...v.b,v.alpha]),...out.rings.flatMap(v=>[v.x,v.y,v.z,v.r,v.alpha])];
   assert.ok(nums.every(Number.isFinite));
   assert.ok(out.sprites.length<=(low?70:150)&&out.lines.length<=(low?180:420));
   return JSON.stringify(out);
  });
  assert.equal(new Set(signatures).size,attacks.length);
 }
});
