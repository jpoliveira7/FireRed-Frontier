import assert from 'node:assert/strict';
import {contactBlocks394,refreshContact394,initialContact394} from './contact-budget-v394.mjs';
import {createPerformanceGovernor} from './performance-v22.mjs';
for(const size of [1,19,2000,250000]){
 const blocks=contactBlocks394(size),data=i=>i===size-1?-3:Math.sin(i),budget=617;initialContact394(blocks,data);
 let cursor=0,total=0;for(let j=0;j<Math.ceil(size/(budget-60))+4;j++){const out=refreshContact394(blocks,cursor,budget,data);cursor=out.cursor;assert(out.reads<=budget);total+=out.reads}
 assert.equal(Math.min(...blocks.map(b=>data(b.index))),-3);assert(total>=size);
}
const g=createPerformanceGovernor({dpr:3});
for(let i=0;i<150;i++)g.sample(.1);
assert.equal(g.quality.ratio,.8);assert.equal(g.quality.fps,30);
for(let i=0;i<2700;i++)g.sample(1/60);
assert.equal(g.quality.fps,60);assert(g.quality.ratio>=1.2);
g.reset();assert.equal(g.fps,0);
const hd=createPerformanceGovernor({dpr:3,auto:false});for(let i=0;i<300;i++)hd.sample(.1);assert.equal(hd.quality.ratio,1.5);
