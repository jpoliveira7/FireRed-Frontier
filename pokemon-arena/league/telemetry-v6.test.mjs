import test from 'node:test';
import assert from 'node:assert/strict';
import {validateBatch,telemetryHttp} from './telemetry-v6.mjs';
const e={id:'11111111-1111-4111-8111-111111111111',session:'22222222-2222-4222-8222-222222222222',version:'73.0.1',name:'session_start'};
test('strict validation and client identity rejection',()=>{
 assert.equal(validateBatch({events:[e]}).length,1);
 for(const bad of [{...e,uid:2},{...e,name:'unknown'},{...e,detail:'email@example.com'},{...e,durationMs:-1},{...e,version:'bad'},{...e,name:'battle_end',detail:'ranked',outcome:'win'}])assert.equal(validateBatch({events:[bad]}),null);
 assert.equal(validateBatch({events:[e,e]}),null);
 assert.equal(validateBatch({events:Array(11).fill(e)}),null);
 assert.ok(validateBatch({events:[{...e,name:'battle_end',detail:'campaign',outcome:'win',durationMs:2000}]}));
});
function fake(){
 const consent=new Map(),events=new Map(),log=[];
 const db={async exec(q){log.push(q)},prepare(q){return{
  async get(uid){return consent.has(uid)?{enabled:consent.get(uid)}:undefined},
  async run(...args){if(q.startsWith('INSERT INTO telemetry_consent')){consent.set(args[0],args[1]);return {changes:1}}
   if(q.startsWith('DELETE FROM')){for(const [id,uid] of events)if(uid===args[0])events.delete(id);return {changes:1}}
   if(q.startsWith('INSERT INTO telemetry_events')){if(events.has(args[0]))return {changes:0};events.set(args[0],args[1]);return {changes:1}}
   throw Error('unexpected query')
  }
 }}};return {db,consent,events,log}
}
test('disabled default, authorization, consent, idempotency, withdrawal',async()=>{
 const {db,events}=fake(),base={db,uid:4,method:'POST',route:'/api/telemetry/events',body:{events:[e]},approved:true,limit:()=>true};
 assert.equal((await telemetryHttp(base)).status,503);
 assert.equal((await telemetryHttp({...base,enabled:true,approved:false})).status,403);
 assert.equal((await telemetryHttp({...base,enabled:true,limit:()=>false})).status,429);
 const send=overrides=>telemetryHttp({...base,enabled:true,...overrides});
 assert.equal((await send({})).status,403);
 assert.equal((await send({route:'/api/telemetry/consent',body:{enabled:true}})).status,200);
 assert.equal((await send({})).value.accepted,1);
 assert.equal(events.get(e.id),4);
 assert.equal((await send({})).value.accepted,0);
 assert.equal((await send({uid:5})).status,403);
 assert.equal((await send({route:'/api/telemetry/consent',body:{enabled:false}})).status,200);
 assert.equal(events.size,0);
 assert.equal((await send({})).status,403);
});
test('database failure returns controlled 503',async()=>{
 const r=await telemetryHttp({db:{prepare(){throw Error('offline')}},uid:4,method:'GET',route:'/api/telemetry/consent',approved:true,enabled:true,limit:()=>true});
 assert.equal(r.status,503);
});
