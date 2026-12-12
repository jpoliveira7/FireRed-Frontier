import {test} from 'node:test';
import assert from 'node:assert/strict';
import {effects407} from './moves-v407.mjs';
import {beginPose} from './entry-v428.mjs';
import {createProjectile,stepProjectile} from './rules-v31.mjs';
import {sampleEffects} from './effects-v36.mjs';
const types='electric fire water grass ice psychic flying dragon normal bug ground steel rock fighting poison fairy ghost dark'.split(' ');
const player={x:1,z:2},enemy={x:-1,z:-2};
for(const low of [true,false])for(const rival of [true,false])for(const type of types)test(type+' travel rival='+rival+' low='+low,()=>{
 const [p,e,h,k]=rival?[enemy,player,3,.6]:[player,enemy,.6,3];
 const a={kind:rival?'bolt':'shot',type,dur:1,t:0,launched:true},shot=createProjectile(a,p,e);
 let frames=0;
 while(stepProjectile(shot,e,1/60)==='flying'){
  a.t+=1/60;frames++;
  const s=Object.freeze({...shot}),lines=[],sprites=[];
  effects407(a,p,e,[s],low,(...args)=>sprites.push(args),(...args)=>lines.push(args),()=>[],h,1,k);
  assert(lines.length>0&&lines.length<=(low?30:55));
  assert([...lines,...sprites].flat(Infinity).every(Number.isFinite));
  const out=sampleEffects({player,enemy,playerHeight:.6,enemyHeight:3,playerType:type,enemyType:type,...(rival?{enemyAttack:{phase:'strike',projectile:s}}:{projectiles:[s]})},low);
  const u=Math.hypot(s.x-p.x,s.z-p.z)/Math.hypot(e.x-p.x,e.z-p.z);
  assert(Math.abs(out.lights[0].y-(h*.58*(1-u)+k*.52*u))<1e-6);
  assert.equal(out.lines.length,low?4:7);
 }
 assert(frames>5);
 for(const hit of [true,false])assert.equal(effects407({...a,hit},p,e,[],low,assert.fail,assert.fail,()=>[],h,1,k),0);
});
test('Reset only on entry, rematch or return after absence',()=>{
 const slot={};
 for(const [duel,frame,reset] of [[0,1,true],[0,2,false],[1,3,true],[1,4,false],[1,8,true],[2,9,true]])assert.equal(beginPose(slot,duel,frame),reset);
});
