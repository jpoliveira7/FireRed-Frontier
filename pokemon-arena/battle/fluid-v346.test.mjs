import assert from 'node:assert/strict';import {createPacer346,canBuffer346} from './fluid-v346.mjs';
for(const hz of [30,60,90,120,144])for(const rate of [30,60]){const p=createPacer346();let frames=0;for(let i=0;i<hz*10;i++)if(p.step(1/hz,rate)!==null)frames++;assert.ok(Math.abs(frames-Math.min(hz,rate)*10)<=1)}
assert.ok(canBuffer346({id:-1,playing:true,active:false,recovery:.1,stun:0,dodge:0,energy:5,cost:5}));assert.equal(canBuffer346({id:-1,playing:true,active:false,recovery:.95,stun:0,dodge:0,energy:5,cost:5}),false);console.log('Frame pacing checks passed');
