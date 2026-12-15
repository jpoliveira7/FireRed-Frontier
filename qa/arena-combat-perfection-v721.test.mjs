import test from 'node:test';
import assert from 'node:assert/strict';
import {precise34} from '../pokemon-arena/battle/timing34.mjs';
import {advanceOpponent} from '../pokemon-arena/battle/opponent-v36.mjs';
const p={x:0,z:0},e={x:2,z:0},small={contact:.75,playerRadius:.25},large={contact:1.55,playerRadius:.8};
test('melee dodge timing uses actual reach, approach speed and impact deadline',()=>{
 const a={kind:'melee',phase:'strike',launch:.23,t:.13,hit:false};
 assert.equal(precise34(a,p,e,small),true);
 assert.equal(precise34(a,p,{x:2.5,z:0},small),false);
 assert.equal(precise34(a,p,{x:2.5,z:0},large),true);
 assert.equal(precise34(a,p,{x:2.5,z:0},{...large,enemySlow:true}),true);
 assert.equal(precise34(a,p,{x:2.8,z:0},{...large,enemySlow:true}),false);
 assert.equal(precise34({...a,t:.4},p,e,large),true);
 assert.equal(precise34({...a,t:.91},p,{x:2.5,z:0},large),false);
 assert.equal(precise34({...a,hit:true},p,e,large),false);
});
test('ranged dodge timing uses the actual collision radius and projectile lifetime',()=>{
 const a={kind:'ranged',phase:'strike',hit:false,projectile:{x:-1.1,z:.65,vx:4,vz:0,life:1}};
 assert.equal(precise34(a,p,e,small),false);
 assert.equal(precise34(a,p,e,large),true);
 assert.equal(precise34({...a,projectile:{...a.projectile,life:.01}},p,e,large),false);
 assert.equal(precise34({...a,projectile:{...a.projectile,vx:-4}},p,e,large),false);
 assert.equal(precise34({...a,projectile:{...a.projectile,x:0,z:0}},p,e,small),true);
});
test('a rival projectile missing naturally is not counted as a successful dodge or rewarded',()=>{
 const outcomes=[],notices=[];
 const r=advanceOpponent({player:{x:0,z:0},enemy:{x:3,z:0},enemyAttack:{kind:'ranged',phase:'strike',t:.5,launch:.23,projectile:{x:3,z:3,vx:1,vz:0,life:.001}},nextEnemy:10,elapsed:2,eHP:100,pHP:100,active:null,charge:false,dodge:.5,guard:0,superCharge:0,hitStop:0,fx:[],enemyStun:0,playerStun:0,counterReady:0,timedDefense712:true},1/60,{notice:n=>notices.push(n),cue:()=>{},beep:()=>{},damage:()=>{},onOutcome:(k,x)=>outcomes.push(x)});
 assert.deepEqual(outcomes,['miss']);assert.ok(notices.includes('ATAQUE FALHADO'));assert.equal(r.counterReady,0);assert.equal(r.pHP,100);
});
