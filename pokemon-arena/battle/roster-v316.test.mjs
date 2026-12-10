import assert from 'node:assert/strict';
import './roster-v316.js';
const p=globalThis.ArenaRoster316;
assert.deepEqual([...p.ids].sort((a,b)=>a-b),[4,6,25,68,132,133,147,150,183,246,248,417,448,778]);
assert.equal(p.permits(4,true),true);assert.equal(p.permits(4,false),false);assert.equal(p.permits(7,false),false);assert.equal(p.permits(183,false),true);assert.equal(p.permits(25,true),false);assert.equal(p.permits(183,true),false);assert.equal(p.permits(133,false),true);assert.equal(p.permits(133,true),false);
assert.deepEqual(p.odds(),{R:60,SR:30,SSR:9,LEGEND:1});
assert.equal(p.rankFor('SR',true),'SR');
const ten=p.draw({count:10,pity:0,random:()=>.9});assert.equal(ten.result.at(-1).rank,'SR');assert.ok(ten.result.every(v=>p.permits(v.id,v.shiny)));
assert.equal(p.draw({count:1,pity:99,random:()=>.9}).result[0].id,150);
for(let i=0;i<1000;i++)for(const v of p.draw({count:10,pity:i%100}).result)assert.ok(p.permits(v.id,v.shiny));
assert.deepEqual(p.modes,['free','training','tower','survival']);
console.log('Curated roster, variants, odds, guarantee, and mode policy PASS');

assert.equal(p.permits(448,true),true);assert.equal(p.permits(448,false),false);

assert.equal(p.permits(778,false),true);assert.equal(p.permits(778,true),false);
