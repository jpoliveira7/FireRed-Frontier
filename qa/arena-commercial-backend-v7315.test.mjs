import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createCommercialServer,createFileStore,normalizePolicy} from '../server/arena-commercial/server.mjs';
import {RELEASE_POLICY} from '../pokemon-arena/ads/commercial-launch-v7314.mjs';
const approved={...RELEASE_POLICY,mode:'commercial',emergencyStop:false,rightsApproved:true,contractApproved:true,privacyApproved:true,audienceApproved:true,qaApproved:true,releaseApproved:true,allowedHosts:['example.com'],campaigns:[{id:'a',name:'Fictício',title:'Title',description:'Text',destination:'https://example.com/info',start:10,end:20}]};
test('policy validates every campaign and strips extra fields',()=>{assert.equal(normalizePolicy({...approved,secret:'x'}).secret,undefined);for(const p of [{...approved,rightsApproved:'true'},{...approved,allowedHosts:['localhost']},{...approved,campaigns:[...approved.campaigns,...approved.campaigns]},{...approved,campaigns:[{...approved.campaigns[0],destination:'https://example.com/?id=1'}]}])assert.throws(()=>normalizePolicy(p))});
test('authenticated updates, revision conflict, persistent stop and fail closed',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'arena-commercial-'));const file=join(dir,'policy.json'),token='x'.repeat(48);
 const server=createCommercialServer({store:createFileStore(file),token,clock:()=>15});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const call=async(path,method='GET',data,headers={})=>{const r=await fetch(base+path,{method,headers:{Authorization:'Bearer '+token,...(data===undefined?{}:{'Content-Type':'application/json'}),...headers},body:data===undefined?undefined:JSON.stringify(data)});return {status:r.status,cache:r.headers.get('cache-control'),data:await r.json()}};
 try{
  assert.equal((await call('/api/admin/policy','GET',undefined,{Authorization:'Bearer wrong'})).status,401);
  assert.equal((await call('/api/admin/policy','GET',undefined,{Origin:'https://example.com'})).status,403);
  assert.equal((await call('/api/admin/policy')).data.revision,0);
  assert.equal((await call('/api/admin/policy','PUT',{revision:0,policy:{}})).status,400);
  const a=await call('/api/admin/policy','PUT',{revision:0,policy:approved});assert.equal(a.status,200);assert.equal(a.data.evaluation.ready,true);assert.equal(a.data.deliveryEnabled,false);
  const pub=await call('/api/sponsor');assert.equal(pub.data.enabled,false);assert.equal(pub.data.sponsor,null);assert.match(pub.cache,/no-store/);
  assert.equal((await call('/api/admin/policy','PUT',{revision:0,policy:approved})).status,409);
  assert.equal((await call('/api/admin/stop','POST')).data.emergencyStop,true);
  const restarted=await createFileStore(file).read();assert.equal(restarted.revision,2);assert.equal(restarted.policy.mode,'disabled');
  assert.equal((await call('/api/admin/policy','PUT',{revision:1,policy:approved})).status,409);
  await writeFile(file,'broken');assert.equal((await call('/api/admin/policy')).status,503);assert.equal((await call('/api/sponsor')).data.enabled,false);
  assert.equal((await call('/api/admin/stop','POST')).status,200);assert.equal((await createFileStore(file).read()).policy.emergencyStop,true);
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});
