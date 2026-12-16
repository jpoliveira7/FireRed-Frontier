import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createLifecycle} from './integration-v6.mjs';
const a='a'.repeat(64),b='b'.repeat(64);
test('native identity, explicit consent, real rarity and battle outcome',async()=>{
 let consent=false,n=0,now=1000;const batches=[];let state;
 const c=createLifecycle({version:'73.0.1',uuid:()=>('00000000-0000-4000-8000-'+String(++n).padStart(12,'0')),clock:()=>now,onState:s=>state=s,request:async(token,path,{method,body})=>{
  assert.equal(token,a);if(path.endsWith('/consent')){if(method==='POST')consent=body.enabled;return {enabled:consent}}
  batches.push(body.events);return {accepted:body.events.length};
 }});
 await c.sync(a);assert.equal(state.enabled,false);assert.equal(c.battle('story','win',5),false);
 assert.equal(await c.setConsent(true),true);assert.equal(c.battle('story','win',5),true);assert.equal(c.summon('SSR'),true);
 now+=6000;c.background();await c.flush();
 assert.deepEqual(batches.flat().map(x=>x.name),['session_start','battle_end','summon_result','session_end']);
 assert.equal(batches[0][1].detail,'campaign');assert.equal(batches[0][2].outcome,'ssr');
 assert.equal(await c.setConsent(false),true);assert.equal(c.summon('R'),false);
});
test('failed withdrawal stops local collection and permits retry',async()=>{
 let fail=false,state;
 const c=createLifecycle({version:'1.0.0',onState:s=>state=s,request:async(token,path,{method,body})=>{
  if(method==='GET')return {enabled:true};
  if(fail)throw Error('offline');return {enabled:body.enabled};
 }});
 await c.sync(a);fail=true;assert.equal(await c.setConsent(false),false);
 assert.equal(state.withdrawalPending,true);assert.equal(c.battle('story','win',2),false);
 fail=false;assert.equal(await c.setConsent(false),true);assert.equal(state.withdrawalPending,false);assert.equal(state.enabled,false);
});
test('account switch ignores stale consent; rejects old event batches',async()=>{
 let finish,state;
 const c=createLifecycle({version:'1.0.0',onState:s=>state=s,request:async(token,path)=>{
  if(token===a)return new Promise(resolve=>{finish=resolve});
  return {enabled:false};
 }});
 const first=c.sync(a);await c.sync(b);finish({enabled:true});await first;
 assert.equal(state.enabled,false);assert.equal(c.summon('R'),false);
});
test('preview game has native hooks and matching manifest blob',async()=>{
 const game=await readFile(new URL('../game.html',import.meta.url));
 const version=JSON.parse(await readFile(new URL('../version.json',import.meta.url),'utf8'));
 const hash=createHash('sha1').update('blob '+game.length+'\0').update(game).digest('hex');
 assert.equal(hash,version.gameBlob);
 const text=game.toString('utf8');
 for(const marker of ["import('./telemetry/integration-v6.mjs')","telemetryV6?.sync()","window.ArenaTelemetryV6?.summon(v.rank)","window.ArenaTelemetryV6?.battle(mode,","window.ArenaTelemetryV6?.battle('ranked339'"])assert.ok(text.includes(marker),marker);
});
