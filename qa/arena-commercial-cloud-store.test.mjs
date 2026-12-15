import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSupabaseStore} from '../server/arena-commercial/supabase-store.mjs';
import {RELEASE_POLICY} from '../pokemon-arena/ads/commercial-launch-v7314.mjs';
test('persistent adapter uses revision CAS, records history, fails closed',async()=>{
 let row={revision:0,policy:RELEASE_POLICY,history:[]};
 const fetcher=async(u,opts)=>{
  assert.equal(u.hostname,'zwjlhjawzzptszuirdqg.supabase.co');assert.equal(u.searchParams.get('id'),'eq.1');
  assert.equal(opts.redirect,'error');
  if(opts.method==='PATCH'){if(u.searchParams.get('revision')!=='eq.'+row.revision)return new Response('[]');row=JSON.parse(opts.body)}
  return new Response(JSON.stringify([row]));
 };
 const store=createSupabaseStore({url:'https://zwjlhjawzzptszuirdqg.supabase.co',key:'sb_secret_'+'x'.repeat(32),fetcher});
 assert.equal((await store.read()).revision,0);assert.equal((await store.change(0,p=>p)).revision,1);
 await assert.rejects(store.change(0,p=>p),/revision-conflict/);assert.equal((await store.stop()).policy.emergencyStop,true);assert.equal((await store.read()).history.length,2);
 assert.throws(()=>createSupabaseStore({url:'https://example.com',key:'sb_secret_'+'x'.repeat(32)}));
});
