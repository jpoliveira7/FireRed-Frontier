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
