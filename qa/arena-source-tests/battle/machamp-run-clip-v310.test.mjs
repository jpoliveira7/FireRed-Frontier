import assert from 'node:assert/strict';
import {sampleMachampRun,runWeight,SOURCE_DURATION} from './machamp-run-clip-v310.mjs';
assert.equal(SOURCE_DURATION,2/3);
for(let i=0;i<240;i++){const f=sampleMachampRun(i/240);assert.equal(f.length,14);for(const v of f){assert.ok(v.every(Number.isFinite));assert.ok(Math.abs(Math.hypot(...v)-1)<1e-8);}}
assert.deepEqual(sampleMachampRun(0),sampleMachampRun(1));
assert.notDeepEqual(sampleMachampRun(0),sampleMachampRun(.5));
assert.ok(sampleMachampRun(0)[8][2]>0&&sampleMachampRun(.5)[8][2]<0);
assert.equal(runWeight('run',{move:1},{forward:1,side:0}),1);
for(const action of ['idle','guard','rush','dodge','attack','hit','win','faint'])assert.equal(runWeight(action,{move:1},{forward:1}),0);
assert.equal(runWeight('run',{move:1},{forward:-1}),0);
assert.equal(runWeight('run',{move:1},{forward:0,side:1}),0);
assert.equal(runWeight('run',{move:0},{forward:1}),0);
console.log('Machamp imported run cycle: 240 normalized poses, alternating legs, loop and movement gates PASS');
