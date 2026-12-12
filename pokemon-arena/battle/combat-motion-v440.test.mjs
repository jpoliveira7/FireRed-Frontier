import assert from 'node:assert/strict';
import {motion440} from './combat-motion-v440.mjs';
const sample=(mode,args={},s={})=>{let o;for(let i=0;i<20;i++)o=motion440(s,mode,1/60,args);return o};
assert.ok(sample('charge').lean<-.06);
assert.ok(sample('hit',{hitProgress:.1}).lean<0);
assert.ok(sample('dodge',{side:-1,dodgeProgress:.5}).roll<-.1);
assert.ok(sample('dodge',{side:1,dodgeProgress:.5}).roll>.1);
assert.ok(sample('rush',{ap:.75,kind:'rush'}).lift>0);
assert.ok(sample('run',{speed:3,forward:1}).lean>0);
assert.ok(sample('run',{speed:3,forward:-1}).lean<0);
const state={};sample('charge',{},state);const paused=motion440(state,'charge',0);assert.deepEqual(paused,motion440(state,'charge',0));
assert.deepEqual(motion440(state,'charge',1/60,{},true),{lean:0,roll:0,lift:0});
assert.deepEqual(motion440(state,'faint',1/60),{lean:0,roll:0,lift:0});
assert.deepEqual(motion440(state,'idle',0,{reset:true}),{lean:0,roll:0,lift:0});
for(const mode of ['idle','run','charge','wind','attack','rush','dodge','hit','guard']){const o=sample(mode,{ap:Infinity,speed:NaN,hitProgress:NaN,dodgeProgress:NaN});assert.ok(Object.values(o).every(Number.isFinite));assert.ok(Math.abs(o.lean)<=.21&&Math.abs(o.roll)<=.2&&o.lift<=.08)}
console.log('44.0 motion checks passed');
assert.deepEqual(sample('idle'),{lean:0,roll:0,lift:0});
