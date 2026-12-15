import test from 'node:test';
import assert from 'node:assert/strict';
import {stepProjectile,projectileClash69} from '../pokemon-arena/battle/rules-v31.mjs';
import {advanceOpponent} from '../pokemon-arena/battle/opponent-v36.mjs';

const shot=(extra={})=>({kind:'shot',x:0,z:0,vx:10,vz:0,life:1,r:.1,...extra});
test('a projectile cannot hit beyond its remaining lifetime',()=>{
 const p=shot({life:.02});
 assert.equal(stepProjectile(p,{x:1,z:0},.2),'miss');
 assert.ok(Math.abs(p.x-.2)<1e-9);
 assert.equal(p.life,0);
 assert.equal(stepProjectile(p,{x:.2,z:0},.1),'miss');
});
test('contact before expiration and swept collision still work',()=>{
 assert.equal(stepProjectile(shot({life:.05}),{x:.4,z:0},.2),'hit');
 assert.equal(stepProjectile(shot(),{x:1,z:0},.2),'hit');
 assert.equal(stepProjectile(shot(),{x:1,z:.2},.2),'flying');
 assert.equal(stepProjectile(shot(),{x:1,z:0},.2,.3),'hit');
});
test('invalid timestep cannot advance a projectile or cause a false hit',()=>{
 const p=shot();
 for(const dt of [0,-1,NaN,Infinity])assert.equal(stepProjectile(p,{x:0,z:0},dt),'flying');
 assert.equal(p.x,0);assert.equal(p.life,1);
 assert.equal(stepProjectile(shot({vx:NaN}),{x:0,z:0},.1),'miss');
 assert.equal(stepProjectile(shot({dead:true}),{x:0,z:0},.1),'miss');
});
test('opposing projectiles only clash while both are alive',()=>{
 const a=shot(),b=shot({x:2,vx:-10});
 assert.ok(projectileClash69(a,b,.2));
 assert.equal(projectileClash69({...a,life:.01},b,.2),false);
 assert.equal(projectileClash69(a,{...b,life:.01},.2),false);
});
function rival(life){
 const outcomes=[],notices=[];
 const result=advanceOpponent({player:{x:1,z:0},enemy:{x:0,z:0},enemyAttack:{kind:'ranged',phase:'strike',t:.5,launch:.23,projectile:{x:0,z:0,vx:10,vz:0,life}},nextEnemy:10,elapsed:2,eHP:100,pHP:100,active:null,charge:false,dodge:0,guard:0,superCharge:0,hitStop:0,fx:[],enemyStun:0,playerStun:0,counterReady:0,timedDefense712:true,spacing405:{contact:1.05,idle:1.75,playerRadius:.25,enemyRadius:.38}},.2,{notice:n=>notices.push(n),cue(){},beep(){},damage(){},onOutcome:(k,x)=>outcomes.push(x)});
 return {result,outcomes,notices};
}
test('rival uses the same lifetime limit: no phantom damage',()=>{
 const {result,outcomes,notices}=rival(.02);
 assert.equal(result.pHP,100);assert.deepEqual(outcomes,['miss']);
 assert.ok(notices.includes('ATAQUE FALHADO'));
});
test('rival still inflicts damage when contact occurs before expiry',()=>{
 const {result,outcomes}=rival(.3);
 assert.ok(result.pHP<100);assert.deepEqual(outcomes,['hit']);
});

import {chargeDelay722,isAttackTap722,keyboardAction722} from '../pokemon-arena/battle/input-v722.mjs';
import {rivalStep} from '../pokemon-arena/battle/tactics-v2182.mjs';
test('tap and charge share the same threshold with no dead zone',()=>{
 assert.equal(chargeDelay722(false),400);assert.equal(chargeDelay722(true),250);
 for(const ms of [0,249,250,251,350,400])assert.equal(isAttackTap722(ms),true);
 assert.equal(isAttackTap722(401),false);assert.equal(isAttackTap722(251,true),false);
 for(const ms of [NaN,Infinity,-1])assert.equal(isAttackTap722(ms),false);
});
test('keyboard commands use action-specific routing only during play',()=>{
 assert.deepEqual(keyboardAction722('u',true),{kind:'super'});
 assert.deepEqual(keyboardAction722('U',true),{kind:'super'});
 assert.deepEqual(keyboardAction722('g',true),{kind:'guard'});
 assert.deepEqual(keyboardAction722('d',true),{kind:'dodge'});
 assert.deepEqual(keyboardAction722('ArrowUp',true),{kind:'move',direction:[0,-50]});
 assert.deepEqual(keyboardAction722('4',true),{kind:'attack',id:3});
 for(const key of ['u','ArrowUp',' '])assert.equal(keyboardAction722(key,false),null);
 for(const key of ['constructor','toString','Tab','5',null])assert.equal(keyboardAction722(key,true),null);
});
const tactical722={label:'Desafio',range:3,move:1.88,flow71:true,evadeChance:1,evadeCD:2.8};
test('AI cannot start another dodge or spend a second dodge cost mid-evasion',()=>{
 const old={x:1.5,z:0,left:.5};
 const enemy={x:0,z:0,evade:old,evadeAfter:0};
 const active={kind:'shot',t:.3,dur:1};
 assert.equal(rivalStep(enemy,{x:0,z:4},active,.02,5,tactical722,{random:()=>0}),false);
 assert.equal(enemy.evade,old);assert.ok(enemy.x>0);assert.ok(old.left<.5);
 assert.equal(enemy.seenAttack,undefined);
});
test('paralysis reduces rival ordinary movement by 35 percent',()=>{
 const p={x:0,z:5},a={x:0,z:0},b={x:0,z:0};
 rivalStep(a,p,null,.05,1,tactical722);
 rivalStep(b,p,null,.05,1,tactical722,{slow:true});
 assert.ok(Math.hypot(a.x,a.z)>0);
 assert.ok(Math.abs(Math.hypot(b.x,b.z)/Math.hypot(a.x,a.z)-.65)<1e-9);
});

import {earlyAim722} from '../pokemon-arena/battle/rules-v31.mjs';
test('ordinary target tracking is limited to the first fifth of ranged preparation',()=>{
 const target={x:1.5,z:2},a={kind:'shot',t:.16,dur:1};
 assert.deepEqual(earlyAim722(a,target),[1.5,2]);
 assert.deepEqual(earlyAim722({...a,kind:'bolt',t:.20},target),[1.5,2]);
 for(const attack of [{...a,t:.201},{...a,launched:true},{...a,hit:true},{...a,kind:'super'},{...a,kind:'rush'},{...a,dur:0}])assert.equal(earlyAim722(attack,target),null);
 assert.equal(earlyAim722(a,target,{evading:true}),null);
 assert.equal(earlyAim722(a,target,{lesson:true}),null);
 assert.equal(earlyAim722(a,{x:NaN,z:0}),null);
});
