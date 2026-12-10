import assert from 'node:assert/strict';
import {legWeight,legOffset} from './kabuto-motion-v2591.mjs';
assert.equal(legWeight(.8,.9,0),0);
assert.equal(legWeight(0,.1,0),0);
assert.ok(legWeight(.8,.1,0)>.8);
assert.deepEqual(legOffset(.8,.9,0,0,1,1,1,1,0),[0,0,0]);
assert.notDeepEqual(legOffset(.8,.1,0,.1,1,0,0,0,0),legOffset(.8,.1,0,.6,1,0,0,0,0));
assert.notDeepEqual(legOffset(.8,.1,0,.1,1,0,0,0,0),legOffset(-.8,.1,0,.1,1,0,0,0,0));
assert.notDeepEqual(legOffset(.8,.1,0,0,0,1,0,0,0),legOffset(.8,.1,0,0,0,0,0,0,0));
assert.notDeepEqual(legOffset(.8,.1,0,0,0,0,1,0,0),legOffset(.8,.1,0,0,0,0,0,0,0));
for(let i=0;i<100;i++){const a=legOffset(Math.sin(i),i/100,Math.cos(i),i/30,1,1,1,1,i);assert.ok(a.every(Number.isFinite))}
