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
