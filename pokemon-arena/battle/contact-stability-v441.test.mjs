import assert from 'node:assert/strict';
import {stableContact441} from './contact-budget-v394.mjs';
const s={};assert.equal(stableContact441(s,.12,0,'idle',true),.12);
for(let i=0;i<120;i++){const old=s.y;stableContact441(s,.12+(i%2?.02:-.02),1/60,'idle');assert.ok(Math.abs(s.y-old)<.008)}
assert.ok(Math.abs(s.y-.12)<.004);const paused=s.y;assert.equal(stableContact441(s,.3,0,'attack'),paused);assert.equal(stableContact441(s,.3,0,'idle',true),.3);
for(let i=0;i<60;i++)stableContact441(s,.4,1/60,'attack');assert.ok(Math.abs(s.y-.4)<.003);assert.equal(stableContact441(s,NaN,1/60,'idle'),s.y);
console.log('44.1 contact checks passed');
