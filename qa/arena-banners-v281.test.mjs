import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../pokemon-arena/game.html',import.meta.url),'utf8');
const start=html.indexOf('const Summoning22='),end=html.indexOf('/* REWARDS28 START */');
const S=vm.runInThisContext(html.slice(start,end)+'\nSummoning22');
const ds=html.indexOf('const data=['),de=html.indexOf('];',ds);
const roster=JSON.parse(html.slice(ds+11,de+1));
const seen=new Set();let checks=0;
function check(v,msg){assert.ok(v,msg);checks++}
check(S.banners.length===5);
for(const b of S.banners){
 const pool=S.bannerRoster(b.id,roster),ids=new Set(pool.map(d=>d.id));
 check(pool.length>0&&pool.length<roster.length,b.id);
 for(const d of pool){check(!seen.has(d.id),'overlapping '+d.id);seen.add(d.id)}
 for(const id of b.featured)check(ids.has(id),'featured outside pool');
 for(const rank of S.ranks)check(pool.some(d=>S.rank(d.id)===rank),'missing '+rank);
 for(const [roll,rank] of [[.005,'LEGEND'],[.05,'SSR'],[.25,'SR'],[.99,'R']]){
  for(let i=0;i<101;i++){let j=0;const r=S.draw({banner:b.id,count:1,pity:0,roster,random:()=>j++===0?roll:i/101});check(r.result[0].rank===rank&&ids.has(r.result[0].id),b.id+' '+rank)}
 }
 const guaranteed=S.draw({banner:b.id,count:1,pity:99,roster,random:()=>.99});
 check(guaranteed.result[0].rank==='LEGEND'&&ids.has(guaranteed.result[0].id)&&guaranteed.pity===0);
 const multi=S.draw({banner:b.id,count:10,pity:0,roster,random:()=>.99});
 check(multi.result.length===10&&multi.result.every(v=>ids.has(v.id))&&multi.result[9].rank==='SR');
}
check(seen.size===roster.length,'catalog coverage');
check(html.includes('id="cinematic281"')&&html.includes('summonMenu281')&&html.includes('rewardMenu281'));
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(m[2].trim()&&!/type=["'](?:application\/json|module)/.test(m[1])){new vm.Script(m[2]);checks++}}
console.log(checks+' exclusive pool, guarantees and source checks PASS');


const ctx=vm.createContext({});vm.runInContext(readFileSync(new URL('../pokemon-arena/battle/roster-v316.js',import.meta.url),'utf8'),ctx);
const R=ctx.ArenaRoster316,legendIds=[150,151,384],shared=new Set(R.sharedIds),all=new Set(),exclusive=new Set();
assert.equal(shared.size,24);assert.equal(R.models.length,72);
for(const id of legendIds){
 const pool=R.bannerPool(id),ids=new Set(pool.map(m=>m.id)),ex=R.exclusiveByLegend[id];
 assert.equal(ids.size,40);assert.equal(ex.length,16);assert.equal(pool.filter(m=>m.rank==='LEGEND').length,1);
 for(const x of ex){assert.ok(!exclusive.has(x)&&!shared.has(x));exclusive.add(x);assert.ok(ids.has(x));assert.ok(R.isExclusive(id,x))}
 for(const x of shared)assert.ok(ids.has(x));
 for(const x of ids)all.add(x);
 for(const [roll,rank] of [[.005,'LEGEND'],[.02,'LR'],[.08,'SSR'],[.25,'SR'],[.99,'R']]){
  const expected=pool.filter(m=>m.rank===rank);assert.ok(expected.length>0);
  const drawn=new Set();for(let i=0;i<expected.length;i++){let j=0;const r=R.draw({count:1,legendId:id,random:()=>j++%2===0?roll:(i+.5)/expected.length});assert.equal(r.result[0].rank,rank);assert.ok(ids.has(r.result[0].id));drawn.add(r.result[0].id)}
  assert.equal(drawn.size,expected.length);
 }
 const pity=R.draw({count:1,pity:99,legendId:id,random:()=>.99});assert.equal(pity.result[0].id,id);assert.equal(pity.pity,0);
 const multi=R.draw({count:10,legendId:id,random:()=>.99});assert.ok(multi.result.every(v=>ids.has(v.id)));assert.equal(multi.result[9].rank,'SR');
}
assert.equal(all.size,72);assert.equal(exclusive.size,48);assert.throws(()=>R.bannerPool(99999));assert.deepEqual(JSON.parse(JSON.stringify(R.odds())),{R:58,SR:28,SSR:10,LR:3,LEGEND:1});
console.log('V68: all 72 species, 3x40 pools, exclusive draws, pity and odds PASS');
