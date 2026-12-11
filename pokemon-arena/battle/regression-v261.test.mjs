import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Script,runInNewContext} from 'node:vm';
import {terminalPhase,frameDelta} from './battle-perfection-v255.mjs';
import {createProjectile,stepProjectile,scaledDamage,canQueue} from './rules-v31.mjs';
import {roster,createFighter,attackDamage,moveCards,typeFactor,nextAlive} from './teams-v27.mjs';
const html=await readFile(new URL('../game.html',import.meta.url),'utf8');
const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>!/\bsrc=/.test(m[1]));
for(const m of scripts)new Script(m[2],{filename:'game.html'});
const source=html.slice(html.indexOf('function commitWaveReward(){'),html.indexOf('function survivalChoice(){'));
assert.ok(source.startsWith('function commitWaveReward'));
for(const mode of ['tower','survival'])for(const success of [true,false]){
 const initial={credits:100,tower:0,universe:{records:{survival:0}},xp:{25:10},exp373:0};
 const ctx={save:structuredClone(initial),mode,wave:3,selected:25,matchWins:0,console:{warn(){}},persist:()=>success};
 ctx.awardXp=(id,n)=>ctx.save.xp[id]+=n;
 ctx.creditExp373=(s,n)=>s.exp373+=n;
 assert.equal(runInNewContext(source+'\ncommitWaveReward()',ctx),success);
 assert.equal(ctx.matchWins,success?1:0);
 if(!success)assert.deepEqual(JSON.parse(JSON.stringify(ctx.save)),initial);
 else{assert.equal(ctx.save.credits,169);assert.equal(ctx.save.xp[25],35);assert.equal(ctx.save.exp373,25);assert.equal(mode==='tower'?ctx.save.tower:ctx.save.universe.records.survival,3);}
}
assert.ok(html.includes("if(r.type!=='arena20-v202-result'||!roundReady)return;"));
assert.ok(html.includes("roundToken='';player.hp="));
const engine=await readFile(new URL('./engine-v201.mjs',import.meta.url),'utf8');
assert.ok(engine.includes('if(integrated&&!resultSent261){resultSent261=true;'));
assert.equal(terminalPhase(100,0,10),'enemy-ko');assert.equal(terminalPhase(0,100,10),'player-ko');assert.equal(terminalPhase(1,1,0),'result');
assert.equal(frameDelta(10000,1),.1);assert.equal(frameDelta(100,200),0);
assert.equal(canQueue({hit:false},[1,2],1),false);assert.equal(nextAlive([{hp:0},{hp:4}],0),1);
const shot=createProjectile({kind:'shot',type:'normal',id:1,dmg:10},{x:0,z:0},{x:3,z:0});
assert.equal(stepProjectile(shot,{x:3,z:0},.3),'hit');
assert.equal(typeFactor('electric',['ground']),0);
let cases=0;for(const a of roster){const from=createFighter(a.id);assert.equal(moveCards(from).length,4);for(const b of roster){const to=createFighter(b.id);for(const type of from.types){const n=attackDamage(scaledDamage(20,3),from,to,type);assert.ok(Number.isFinite(n)&&n>=0);assert.equal(n===0,typeFactor(type,to.types)===0);cases++;}}}
console.log('Wave rollback, replay guards, HTML syntax, projectiles, KO, and '+cases+' damage combinations: PASS');
