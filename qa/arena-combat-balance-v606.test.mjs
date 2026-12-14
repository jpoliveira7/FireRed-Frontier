import test from 'node:test';
import assert from 'node:assert/strict';
import {createStagger,registerStagger,protectedStagger,rivalPriority,recoveryAfter} from '../pokemon-arena/battle/combat-balance-v606.mjs';
import {advanceOpponent} from '../pokemon-arena/battle/opponent-v36.mjs';
import {rivalStep} from '../pokemon-arena/battle/tactics-v2182.mjs';
import {difficulty} from '../pokemon-arena/battle/difficulty-v36.mjs';
test('three consecutive impacts free either fighter without damage immunity',()=>{
 for(const side of ['player','rival']){
  const s=createStagger();
  assert.equal(registerStagger(s,1,.4).stun,.4,side);
  assert.ok(Math.abs(registerStagger(s,1.8,.4).stun-.22)<1e-8);
  assert.deepEqual(registerStagger(s,2.6,.4),{stun:0,broke:true,protected:true});
  assert.equal(registerStagger(s,3,.9).stun,0);
  assert.equal(protectedStagger(s,5.5),false);
  assert.equal(registerStagger(s,5.5,.4).stun,.4);
 }
});
test('isolated attacks retain normal stagger; no permanent protection',()=>{
 const s=createStagger();registerStagger(s,1,.4);assert.equal(registerStagger(s,4,.4).stun,.4);
 let breaks=0,free=0;for(let i=0;i<120;i++){const r=registerStagger(s,5+i*.25,.36);breaks+=+r.broke;free+=+r.protected}
 assert.ok(breaks>=5&&free>60&&free<120);
});
test('committed rival counterattack cannot be repeatedly interrupted',()=>{
 const s=createStagger();const a={balanceProtected:true,phase:'strike'};
 assert.equal(rivalPriority(s,10,a),true);assert.equal(registerStagger(s,10,.4,rivalPriority(s,10,a)).stun,0);
 a.phase='retreat';assert.equal(rivalPriority(s,10,a),false);
});
test('rival can launch and hit during nonstop player attacks in all difficulties',()=>{
 for(const label of ['easy','normal','hard']){
 const profile=difficulty(label),player={x:0,z:1,tx:0,tz:1},enemy={x:0,z:-1,tx:0,tz:-1},fx=[];
 const state={player,enemy,enemyAttack:null,nextEnemy:0,elapsed:0,eHP:100,pHP:100,playerMaxHP:100,active:{kind:'basic',hit:false},charge:false,dodge:0,guard:0,superCharge:0,hitStop:0,fx,enemyStun:0,playerStun:0,counterReady:0,balancePriority:true,profile};
 const ui={notice(){},cue(){},beep(){},damage(){}};
 for(let i=0;i<240&&state.pHP===100;i++){state.elapsed=i/60;Object.assign(state,advanceOpponent(state,1/60,ui));}
 assert.ok(state.pHP<100,label);
 }
});
test('rival can move while player is attacking; normal spacing preserved',()=>{
 const player={x:0,z:2},enemy={x:0,z:-2,tx:0,tz:-2};
 rivalStep(enemy,player,{kind:'basic',hit:false,t:0,dur:.83},.1,1,difficulty('normal'),{freeMove:true,random:()=>1});
 assert.ok(Math.hypot(enemy.x,enemy.z+2)>0);
});
test('heavy attacks allow longer natural recovery',()=>{assert.ok(recoveryAfter('basic')<recoveryAfter('rush'));assert.ok(recoveryAfter('rush')<recoveryAfter('super'))});

import {tacticalBasicCost,tacticalEnergyRate,tacticalRecovery} from '../pokemon-arena/battle/combat-balance-v606.mjs';
test('tactical basic costs and regeneration prevent infinite attack spam',()=>{assert.equal(tacticalBasicCost('basic'),8);assert.equal(tacticalBasicCost('shot'),10);assert.equal(tacticalEnergyRate(),4);assert.equal(tacticalEnergyRate({charge:true}),15);for(const k of ['active','playerStun','dodge','guard','recovery'])assert.equal(tacticalEnergyRate({charge:true,[k]:1}),0);let energy=100,attacks=0;while(energy>=8){energy-=8;energy+=.83*tacticalEnergyRate({active:true})+.38*tacticalEnergyRate({recovery:1});attacks++}assert.equal(attacks,12);assert.ok(tacticalRecovery('basic',true)>=.75);assert.ok(tacticalRecovery('super')>tacticalRecovery('basic'));});
