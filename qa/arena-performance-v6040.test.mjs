import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createPerformanceGovernor as governor} from '../pokemon-arena/battle/performance-v22.mjs';
const drive=(g,hz,s,work=.003)=>{for(let i=0;i<Math.round(hz*s);i++){g.sample(1/hz);g.sampleWork(work)}return g};
test('full effects under normal load',()=>assert.equal(drive(governor({dpr:3}),60,20).quality.effectsLow,false));
test('sustained load reduces effects before 30 FPS',()=>{const g=drive(governor({dpr:3}),60,6,.015);assert.ok(g.tier>=2);assert.equal(g.quality.fps,60);assert.equal(g.quality.effectsLow,true)});
test('recovery restores full effects',()=>{const g=drive(governor({dpr:3}),30,15);drive(g,60,120);assert.equal(g.quality.effectsLow,false)});
test('low and manual quality preserve user choice',()=>{assert.equal(governor({low:true}).quality.effectsLow,true);assert.equal(drive(governor({auto:false}),30,20).quality.effectsLow,false)});
test('renderer forwards adaptive quality to effect sampling',()=>{const read=n=>readFileSync(new URL('../pokemon-arena/battle/'+n,import.meta.url),'utf8');assert.match(read('renderer-v37.mjs'),/battleEffects\.draw\(effects,effectsLow604\)/);assert.match(read('vfx-renderer-v36.mjs'),/state,effectiveLow\)/)});

test('visible multi-second stall immediately lowers GPU load, respects manual quality',()=>{const g=governor({dpr:3});assert.equal(g.recoverVisibleStall(),true);assert.equal(g.tier,2);assert.equal(g.quality.effectsLow,true);assert.equal(g.stallCount,1);const manual=governor({auto:false});assert.equal(manual.recoverVisibleStall(),false);assert.equal(manual.tier,0)});
test('stall recovery clears input and forces a fresh frame without catching up',()=>{const src=readFileSync(new URL('../pokemon-arena/battle/engine-v201.mjs',import.meta.url),'utf8');assert.match(src,/stalled6801\?0:Math.min/);assert.match(src,/if\(stalled6801\)\{cancelMovement\(\);accumulator=renderElapsed=0;presentation607.key=null;pacer346.reset\(\);lastRenderedState=''/);});
