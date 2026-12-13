import {generateKeyPairSync,sign} from 'node:crypto';
const {publicKey,privateKey}=generateKeyPairSync('ed25519');
import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'node:net';
import {setTimeout as delay} from 'node:timers/promises';
test('signed progression, replay protection, roster and matchmaking', {timeout:30000}, async()=>{
 const dir=mkdtempSync(join(tmpdir(),'league-test-'));const listener=createServer();await new Promise(r=>listener.listen(0,'127.0.0.1',r));const port=listener.address().port;await new Promise(r=>listener.close(r));const url='http://127.0.0.1:'+port;
 const child=spawn(process.execPath,[new URL('./server.mjs',import.meta.url).pathname],{env:{...process.env,ADVENTURE_PUBLIC_KEY:publicKey.export({format:'pem',type:'spki'}),PORT:String(port),DB_PATH:join(dir,'league.db'),NODE_ENV:'test'},stdio:'inherit'});
 try{
  let ready=false;for(let i=0;i<60;i++){try{ready=(await fetch(url+'/health')).ok;if(ready)break}catch{}await delay(100)}assert.ok(ready);
  function client(){let cookie='';return async(path,b,expected=200)=>{const r=await fetch(url+'/api/'+path,{method:b===undefined?'GET':'POST',headers:{cookie,'Content-Type':'application/json'},body:b===undefined?undefined:JSON.stringify(b)});const c=r.headers.get('set-cookie');if(c)cookie=c.split(';')[0];const j=await r.json();assert.equal(r.status,expected,JSON.stringify(j));return j}}
  const a=client(),b=client(),guest=client();await guest('state',undefined,401);
  const registered=await a('register',{name:'Trainer_A',password:'example-test-pass-1'});assert.match(registered.recoveryCode,/^[a-f0-9]{48}$/);await b('register',{name:'Trainer_B',password:'example-test-pass-2'});
  const as=(await a('roster')).subject,bs=(await b('roster')).subject;
  const receipt=(subject,revision,collection)=>{
   const payload=JSON.stringify({aud:'arena-league-55',subject,revision,collection});
   return {payload,signature:sign(null,Buffer.from(payload),privateKey).toString('base64url')}
  };
  const cert=receipt(as,1,[{id:25,xp:100},{id:4,xp:0}]);
  await a('adventure-receipt',{...cert,payload:cert.payload.replace('100','5000')},400);
  await b('adventure-receipt',cert,400);
  await a('adventure-receipt',cert);
  await a('adventure-receipt',cert,400);
  await a('adventure-receipt',receipt(as,2,[{id:4,xp:0},{id:4,xp:8}]),400);
  assert.deepEqual((await a('roster')).levels,{4:1,25:2});
  const pick={pokemon:25,revision:1,lv:60,mode:'casual'};
  await a('queue',{...pick,pokemon:133},409);
  await a('queue',{...pick,reserve:133},409);
  await a('queue',{...pick,revision:0},409);
  await a('queue',pick);
  await a('adventure-receipt',cert,409);
  await b('queue',pick);
  await delay(550);assert.equal((await a('state')).queued,'casual');
  await b('leave',{});
  await b('adventure-receipt',receipt(bs,1,[{id:25,xp:50000}]));
  await b('queue',pick);
  await delay(550);assert.equal((await a('state')).queued,'casual');
  await b('leave',{});
  await b('adventure-receipt',receipt(bs,2,[{id:25,xp:100}]));
  await b('queue',{...pick,revision:2});await delay(550);
  const match=(await a('state')).match;
  assert.equal(match.id,(await b('state')).match.id);
  assert.deepEqual(match.fighters.map(f=>f.level),[2,2]);
 }finally{child.kill();await new Promise(r=>child.once('exit',r));rmSync(dir,{recursive:true,force:true})}
});
