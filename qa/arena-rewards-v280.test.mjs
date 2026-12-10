import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync(new URL('../pokemon-arena/game.html',import.meta.url),'utf8');
const start=html.indexOf('/* REWARDS28 START */'),end=html.indexOf('/* REWARDS28 END */');
assert(start>=0&&end>start);
const R=vm.runInThisContext(html.slice(start,end)+'\nRewards28');
const H=3600000,D=24*H,t=Date.UTC(2026,11,7);
let total=0;
const eq=(a,b)=>{assert.deepEqual(a,b);total++};
const fresh=()=>({wins:0,owned:[1,4,7],daily:{date:'2026-12-07',wins:0}});
let s=fresh();
eq(R.normalize(s,t).free,1);eq(R.normalize(s,t+8*H-1).free,1);
eq(R.normalize(s,t+8*H).free,2);eq(R.normalize(s,t+100*H).free,3);
R.normalize(s,t+100*H).free--;eq(R.normalize(s,t+100*H).free,2);
eq(R.normalize(s,t).free,2);
s=fresh();eq(R.claim(s,'welcome',t),{balls:200});eq(R.claim(s,'welcome',t),null);
for(let i=0;i<7;i++){const v=R.daily[i];eq(R.claim(s,'login',t+i*D*2),typeof v==='string'?{rank:v}:{balls:v});eq(R.claim(s,'login',t+i*D*2),null)}
eq(R.claim(s,'login',t),null);
for(let i=7;i<30;i++)R.claim(s,'login',t+i*D*2);
eq(R.claim(s,'month',t+60*D),{rank:'LEGEND'});eq(R.claim(s,'month',t+60*D),null);
s=fresh();R.normalize(s,t);s.daily.wins=3;eq(R.claim(s,'first',t),{balls:20});eq(R.claim(s,'first',t),null);eq(R.claim(s,'daily',t),{balls:20,xp:100});eq(R.claim(s,'daily',t+D),null);
s.wins=10;eq(R.claim(s,'week',t),{rank:'SSR'});eq(R.claim(s,'week',t),null);eq(R.claim(s,'event',t)?.rank,'SR');eq(R.claim(s,'season',t),{balls:20,xp:50});
s.owned=Array.from({length:10},(_,i)=>i+1);eq(R.claim(s,'achievement:10',t),{balls:20});eq(R.claim(s,'achievement:10',t),null);
s=fresh();R.normalize(s,t).birthday='12-07';eq(R.claim(s,'birthday',t),{balls:200});eq(R.claim(s,'birthday',t),null);
const legacy={wins:55,owned:[25,150],balls:83,credits:420,summoning22:{pity:55}};
R.normalize(legacy,t);eq(legacy.owned,[25,150]);eq(legacy.balls,83);eq(legacy.credits,420);eq(legacy.summoning22.pity,55);eq(R.available(legacy,t).weekly,0);
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(m[2].trim()&&!/type=["'](?:application\/json|module)/.test(m[1])){new vm.Script(m[2]);total++}}
console.log(total+' rewards, migration and syntax checks passed');
