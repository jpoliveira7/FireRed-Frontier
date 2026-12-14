import test from 'node:test';
import assert from 'node:assert/strict';
import {meleePath603,attackDuration6801} from '../pokemon-arena/battle/dynamic-battle-v253.mjs';
import {reaction395} from '../pokemon-arena/battle/view-v395.mjs';
import {combinedRecoil603,recoil429} from '../pokemon-arena/battle/impact-v429.mjs';
import {rivalStep} from '../pokemon-arena/battle/tactics-v2182.mjs';
const spacing={contact:1.75,idle:3.5},a={from:[0,3.8],aim:[0,-2],kind:'rush',hit:false,strikes:[{at:.42},{at:.65},{at:.82}]};
const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<=t);
const at=(f,action=a)=>meleePath603(action,f,spacing);
test('smooth windup and phase continuity',()=>{near(at(0)[1],3.8);near(at(.001)[1],3.8,.0001);near(at(.2-1e-5)[1],at(.2+1e-5)[1],.001)});
test('multi-hit hold, including crossed final strike',()=>{near(at(.42)[1],-.22);near(at(.78)[1],at(.42)[1]);near(at(.825)[1],at(.42)[1])});
test('retreat preserves original idle distance',()=>{near(at(.82,{...a,hit:true})[1],at(.82)[1]);near(at(1,{...a,hit:true})[1]-a.aim[1],spacing.idle+.03)});
test('impact envelope retains peak and smooth endpoints',()=>{near(reaction395(0,'super'),0);near(reaction395(.055,'super'),.63);near(reaction395(.34,'super'),0)});
test('overlap, side isolation and reduced motion',()=>{const f={actual:true,t:.08,loss:20,maxHP:100,kind:'basic',melee:true};near(combinedRecoil603([f,{...f,t:0}],false,false),recoil429(f,false));near(combinedRecoil603([f],true,false),0);near(combinedRecoil603([f],false,true),recoil429(f,false)*.35)});
test('rival steering is continuous',()=>{const rival=t=>{const e={x:0,z:0};rivalStep(e,{x:0,z:4},null,1/60,t,{label:'Normal',range:4,move:2});return e.x};near(rival(Math.PI/.65-.001),rival(Math.PI/.65+.001),.001);assert.ok(Math.abs(rival(Math.PI/(2*.65)))<=.48*2/60)});

import {readFileSync} from 'node:fs';
import {advanceMotion,separateFighters} from '../pokemon-arena/battle/dynamic-battle-v253.mjs';
test('idle contact resolution does not repel a stationary player or restart movement',()=>{const p={x:0,z:0,tx:0,tz:0},e={x:0,z:.7,tx:0,tz:.7};for(let i=0;i<120;i++){separateFighters(p,e,.6);advanceMotion(p,1/60)}near(p.x,0);near(p.z,0);near(e.z,.7)});
test('one contact solver per tick; swipes cannot queue distant movement',()=>{const read=n=>readFileSync(new URL('../pokemon-arena/battle/'+n,import.meta.url),'utf8');const engine=read('engine-v201.mjs');assert.doesNotMatch(read('opponent-v36.mjs'),/separateFighters\(/);assert.match(engine,/separateFighters\(player,enemy,spacing.contact\)/);assert.match(engine,/player.x\+x,-3.3,3.3\),tz=clamp\(player.z\+z/);assert.match(engine,/lostpointercapture/);assert.match(engine,/addEventListener\('blur',cancelMovement\)/)});

test('faster movement remains bounded and settles at the commanded target',()=>{const p={x:0,z:0,tx:1,tz:0};advanceMotion(p,1/60);near(p.x,2.65/60);let prev=p.x;for(let i=0;i<120;i++){advanceMotion(p,1/60);assert.ok(p.x>=prev&&p.x<=1);prev=p.x;}near(p.x,1);const d={x:0,z:0,tx:1,tz:0};advanceMotion(d,1/60,true);near(d.x,5/60);});
test('faster attack choreography preserves guard and ultimate timing',()=>{near(attackDuration6801({kind:'basic',dur:.83}),.70);near(attackDuration6801({kind:'rush',dur:1.1}),.94);near(attackDuration6801({kind:'shot',dur:.95}),.817);near(attackDuration6801({kind:'bolt',dur:1.5}),1.32);near(attackDuration6801({kind:'guard',dur:1.05}),1.05);near(attackDuration6801({kind:'super',dur:2.8}),2.8);const engine=readFileSync(new URL('../pokemon-arena/battle/engine-v201.mjs',import.meta.url),'utf8');assert.match(engine,/dur:attackDuration6801\(base\)/);});

import './arena-competitive-v6900.test.mjs';
