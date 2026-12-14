import assert from 'node:assert/strict';
import './roster-v316.js';
const p=globalThis.ArenaRoster316;
assert.deepEqual([...p.ids].sort((a,b)=>a-b),[4,6,25,52,57,58,59,68,80,82,88,93,94,100,123,128,132,133,147,149,150,151,156,157,172,183,185,192,194,195,196,197,200,203,214,215,242,246,248,296,331,333,334,335,382,383,384,417,418,447,448,453,454,478,479,637,658,669,701,704,706,744,745,778,887,936,937,959,999,1000,1006,10152]);
assert.equal(p.permits(4,true),true);assert.equal(p.permits(4,false),false);assert.equal(p.permits(7,false),false);assert.equal(p.permits(183,false),true);assert.equal(p.permits(25,true),false);assert.equal(p.permits(183,true),false);assert.equal(p.permits(133,false),true);assert.equal(p.permits(133,true),false);
assert.deepEqual(p.odds(),{R:58,SR:28,SSR:10,LR:3,LEGEND:1});
assert.equal(p.rankFor('SR',true),'SR');
const ten=p.draw({count:10,pity:0,random:()=>.9});assert.equal(ten.result.at(-1).rank,'SR');assert.ok(ten.result.every(v=>p.permits(v.id,v.shiny)));
assert.equal(p.draw({count:1,pity:99,random:()=>.9}).result[0].rank,'LEGEND');
for(let i=0;i<1000;i++)for(const v of p.draw({count:10,pity:i%100}).result)assert.ok(p.permits(v.id,v.shiny));
assert.deepEqual(p.modes,['ranked339','training','survival']);
console.log('Curated roster, variants, odds, guarantee, and mode policy PASS');

assert.equal(p.permits(448,true),true);assert.equal(p.permits(448,false),false);

assert.equal(p.permits(778,false),true);assert.equal(p.permits(778,true),false);

assert.equal(p.permits(706,true),true);assert.equal(p.permits(706,false),false);assert.equal(p.permits(745,false),true);assert.equal(p.permits(10152,false),true);

for(const [id,shiny] of [[215,false],[214,false],[149,true],[200,false],[88,false],[203,false],[128,false]]){assert.equal(p.permits(id,shiny),true);assert.equal(p.permits(id,!shiny),false);}

for(const [id,shiny] of [[156,false],[194,false],[242,false],[296,false],[331,true],[333,false],[335,false],[447,true],[637,false]]){assert.equal(p.permits(id,shiny),true);assert.equal(p.permits(id,!shiny),false);}

for(const [id,shiny] of [[669,true],[185,false],[334,true],[172,false],[704,false],[453,false],[192,true]]){assert.equal(p.permits(id,shiny),true);assert.equal(p.permits(id,!shiny),false);}
assert.equal(p.has(625),false);
