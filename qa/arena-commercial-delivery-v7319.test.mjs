import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveDelivery,gameOrigin} from '../server/arena-commercial/delivery-rc.mjs';
import {RELEASE_POLICY} from '../pokemon-arena/ads/commercial-launch-v7314.mjs';
const now=1000;
const policy={...RELEASE_POLICY,mode:'commercial',emergencyStop:false,rightsApproved:true,contractApproved:true,privacyApproved:true,audienceApproved:true,qaApproved:true,releaseApproved:true,allowedHosts:['example.com'],campaigns:[{id:'test',name:'Fictional',title:'Test',description:'Fixture only',destination:'https://example.com/',start:0,end:2000}]};
const run=(p,authorized=true,t=now)=>resolveDelivery({store:{read:async()=>({policy:p})},authorized,clock:()=>t});
test('separate release gate and every policy gate fail closed',async()=>{
 assert.equal((await run(policy,false)).enabled,false);
 assert.equal((await run(RELEASE_POLICY)).enabled,false);
 for(const k of ['rightsApproved','contractApproved','privacyApproved','audienceApproved','qaApproved','releaseApproved'])assert.equal((await run({...policy,[k]:false})).enabled,false);
 assert.equal((await run({...policy,emergencyStop:true})).enabled,false);
 assert.equal((await run(policy,true,2000)).enabled,false);
 assert.equal((await run({...policy,allowedHosts:[]})).enabled,false);
 assert.equal((await resolveDelivery({authorized:true,store:{read:async()=>{throw Error('offline')}}})).enabled,false);
});
test('eligible fixture discloses only public creative and expiry',async()=>{
 const x=await run(policy);
 assert.equal(x.enabled,true);assert.equal(x.expiresAt,2000);assert.equal(x.sponsor.id,'test');
 assert.deepEqual(Object.keys(x).sort(),['enabled','expiresAt','sponsor']);
});
test('exact HTTPS origins only',()=>{
 assert.equal(gameOrigin('https://example.com'),'https://example.com');
 for(const v of ['*','null','http://example.com','https://example.com/path','https://example.com/'])assert.equal(gameOrigin(v),null);
});

import {request} from 'node:http';
import {createDashboard} from '../server/arena-commercial/dashboard.mjs';
test('public route uses exact origin and contains no admin state',async()=>{
 const panel=createDashboard({client:async()=>{throw Error('not called')},password:'x'.repeat(40),publicOrigin:'https://preview.example.com',allowedGameOrigin:'https://game.example.com',delivery:()=>run(policy)});
 await new Promise(r=>panel.listen(0,'127.0.0.1',r));
 try{
  const headers={host:'preview.example.com','x-forwarded-proto':'https'};
  const get=extra=>new Promise((resolve,reject)=>{
   const req=request({hostname:'127.0.0.1',port:panel.address().port,path:'/api/sponsor',headers:{...headers,...extra}},res=>{
    let body='';res.setEncoding('utf8');res.on('data',x=>body+=x);res.on('end',()=>{try{resolve({status:res.statusCode,headers:res.headers,body:JSON.parse(body)})}catch(e){reject(e)}})
   });req.on('error',reject);req.end();
  });
  let response=await get({origin:'https://other.example.com'});
  assert.equal(response.body.enabled,false);assert.equal(response.headers['access-control-allow-origin'],undefined);
  response=await get({origin:'https://game.example.com'});
  assert.equal(response.status,200);
  assert.equal(response.headers['access-control-allow-origin'],'https://game.example.com');
  assert.equal(response.body.enabled,true);
  response=await get({origin:'https://game.example.com','x-forwarded-proto':'http'});
  assert.equal(response.status,403);
 }finally{await new Promise(r=>panel.close(r))}
});
