import test from 'node:test';
import assert from 'node:assert/strict';
import {createPerformanceGovernor as governor} from '../pokemon-arena/battle/performance-v22.mjs';
const drive=(g,hz,s)=>{for(let i=0;i<Math.round(hz*s);i++)g.sample(1/hz);return g};
test('60 FPS stays HD',()=>assert.equal(drive(governor({dpr:3}),60,20).tier,0));
test('45 FPS triggers adaptation',()=>assert.ok(drive(governor({dpr:3}),45,4).tier>=1));
test('30 FPS switches to lightweight and recovers at 60 FPS',()=>{const g=drive(governor({dpr:3}),30,15);assert.equal(g.quality.fps,30);assert.equal(drive(g,60,100).tier,0)});
test('long interruptions do not cause false downgrade',()=>{const g=drive(governor(),60,2);g.sample(3);assert.equal(drive(g,60,2).tier,0)});
test('manual settings remain unchanged',()=>{assert.equal(drive(governor({auto:false,dpr:3}),25,30).tier,0);assert.equal(drive(governor({low:true,dpr:3}),60,30).quality.fps,30)});
test('reset preserves tier and clears metrics',()=>{const g=drive(governor(),45,4),tier=g.tier;g.reset();assert.equal(g.tier,tier);assert.equal(g.fps,0)});
test('invalid samples are ignored',()=>{const g=governor();g.sample(NaN);g.sample(-1);assert.equal(g.fps,0);assert.equal(g.tier,0)});

test('repeated visible stalls reduce quality',()=>{const g=governor();g.sample(.35);drive(g,60,1);assert.equal(g.sample(.4),true);assert.equal(g.tier,1)});
test('isolated visible stall does not degrade',()=>{const g=governor();g.sample(.4);drive(g,60,7);assert.equal(g.sample(.4),false);assert.equal(g.tier,0)});
test('manual mode ignores spikes',()=>{const g=governor({auto:false});g.sample(.35);g.sample(.35);assert.equal(g.tier,0)});
test('mobile starts with reduced GPU load',()=>{const g=governor({dpr:3});assert.equal(g.quality.ratio,1.25);assert.equal(g.quality.shadowEvery,2)});
