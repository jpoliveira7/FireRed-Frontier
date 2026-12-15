import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createCommercialServer,createFileStore} from '../server/arena-commercial/server.mjs';
import {createClient,execute} from '../server/arena-commercial/control.mjs';
import {RELEASE_POLICY} from '../pokemon-arena/ads/commercial-launch-v7314.mjs';
test('operator console checks transport and refuses invalid commands',async()=>{
 const token='x'.repeat(48);
 for(const base of ['http://example.com','https://user@example.com','https://example.com/path','https://example.com/?x=1'])assert.throws(()=>createClient({base,token}));
 assert.throws(()=>createClient({token:'short'}));
 let count=0;const c=async()=>{count++};
 for(const args of [['apply','p','-1'],['apply','p','1.5'],['unknown'],['stop','extra']])await assert.rejects(execute(c,args));
 assert.equal(count,0);
});
test('private operator history and health persist without enabling delivery',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'arena-control-'));const file=join(dir,'state.json'),token='x'.repeat(48);
 const s=createCommercialServer({store:createFileStore(file),token});await new Promise(r=>s.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+s.address().port,c=createClient({base,token});
 try{
  assert.equal((await fetch(base+'/api/admin/history')).status,401);
  assert.equal((await execute(c,['status'])).deliveryEnabled,false);
  assert.equal((await execute(c,['apply','policy.json','0'],async()=>JSON.stringify(RELEASE_POLICY))).revision,1);
  assert.equal((await execute(c,['stop'])).revision,2);
  const h=await execute(c,['history']);assert.deepEqual(h.events.map(e=>e.action),['emergency-stop','policy-update']);
  assert.deepEqual((await createFileStore(file).read()).history.map(e=>e.revision),[1,2]);
  assert.equal((await execute(c,['status'])).emergencyStop,true);
  assert.equal((await (await fetch(base+'/api/sponsor')).json()).enabled,false);
 }finally{await new Promise(r=>s.close(r));await rm(dir,{recursive:true,force:true})}
});
