import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import pg from 'pg';
import {saveWithHistory,adventureHistoryHttp,HISTORY_LIMIT} from './adventure-history.mjs';
import {adventure} from './adventure.mjs';
import {connectDatabase} from './postgres.mjs';
test('history and restoration on disposable PostgreSQL',async()=>{
 const url=new URL(process.env.DATABASE_URL||'');
 assert.equal(process.env.NODE_ENV,'test');
 assert.ok(['localhost','127.0.0.1'].includes(url.hostname));
 assert.equal(url.pathname,'/arena_history_test');
 const admin=new pg.Client({connectionString:url.href});
 await admin.connect();
 let db;
 try{
  await admin.query("CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE arena_league_app NOLOGIN; CREATE SCHEMA arena_league; CREATE TABLE arena_league.users(id INTEGER PRIMARY KEY); INSERT INTO arena_league.users VALUES (1),(2); CREATE TABLE arena_league.adventure(uid INTEGER PRIMARY KEY,revision INTEGER NOT NULL CHECK(revision>0),snapshot TEXT NOT NULL,previous TEXT,updated BIGINT NOT NULL); GRANT USAGE ON SCHEMA arena_league TO arena_league_app; GRANT SELECT,INSERT,UPDATE ON arena_league.adventure TO arena_league_app; GRANT SELECT,UPDATE ON arena_league.users TO arena_league_app");
  for(const name of ['secure-economy.sql','adventure-history.sql']){
   const sql=await readFile(new URL('./'+name,import.meta.url),'utf8');
   await admin.query(sql);await admin.query(sql);
  }
  await admin.query("INSERT INTO arena_league.secure_wallet VALUES (1,'balls',42)");
  const rights=(await admin.query("SELECT relrowsecurity,has_table_privilege('anon',oid,'SELECT') AS anon_read,has_table_privilege('authenticated',oid,'SELECT') AS public_read,has_table_privilege('arena_league_app',oid,'UPDATE') AS app_update FROM pg_class WHERE relnamespace='arena_league'::regnamespace AND relname='adventure_history'")).rows[0];
  assert.deepEqual(rights,{relrowsecurity:true,anon_read:false,public_read:false,app_update:false});
  db=await connectDatabase();await db.exec('SET ROLE arena_league_app');
  const env={ARENA_ADVENTURE_HISTORY_ENABLED:'1'};
  const snapshot=n=>({owned:[1,25],party:[25],credits:n,xp:{25:1},trainerProfile:{name:'Ash'},balls:n});
  const save=(uid,revision,n,settings=env)=>saveWithHistory(db,uid,{revision,snapshot:snapshot(n)},settings);
  const read=uid=>adventure(db,uid,'GET',null,(status,value)=>({status,value}));
  const request=(uid,route,method,body,overrides={})=>adventureHistoryHttp({db,uid,route,method,body,approved:true,demo:false,limit:()=>true,env,...overrides});
  const list=uid=>request(uid,'/api/adventure/history','GET');
  const restore=(uid,revision,targetRevision)=>request(uid,'/api/adventure/restore','POST',{revision,targetRevision});
  assert.equal((await save(1,0,10,{})).status,200);
  assert.equal((await list(1)).value.versions.length,0);
  assert.equal((await save(1,1,20)).status,200);
  assert.equal((await save(2,0,999)).status,200);
  assert.equal((await save(1,1,123)).status,409);
  assert.equal((await saveWithHistory(db,1,{revision:2,snapshot:{}},env)).status,400);
  assert.deepEqual((await list(1)).value.versions.map(v=>v.revision),[1]);
  assert.deepEqual((await list(2)).value.versions,[]);
  assert.equal((await restore(2,2,1)).status,404);
  assert.equal((await restore(1,3,1)).status,409);
  assert.equal((await restore(1,2,2)).status,400);
  assert.equal((await restore(1,2,1)).status,200);
  const recovered=await read(1);
  assert.equal(recovered.value.revision,3);assert.equal(recovered.value.snapshot.credits,10);
  assert.equal((await restore(1,3,2)).status,200);
  assert.equal((await read(1)).value.snapshot.credits,20);
  assert.equal((await read(2)).value.snapshot.credits,999);
  for(let rev=4;rev<19;rev++)assert.equal((await save(1,rev,rev)).status,200);
  const retained=(await list(1)).value.versions;
  assert.equal(retained.length,HISTORY_LIMIT);assert.deepEqual(retained.map(v=>v.revision),[18,17,16,15,14,13,12,11,10,9]);
  assert.equal((await restore(1,19,1)).status,404);
  assert.equal((await request(1,'/api/adventure/history','GET',null,{env:{}})).status,503);
  assert.equal((await request(1,'/api/adventure/history','GET',null,{approved:false})).status,403);
  assert.equal((await request(null,'/api/adventure/history','GET')).status,401);
  assert.equal((await request(1,'/api/adventure/history','GET',null,{limit:()=>false})).status,429);
  assert.equal((await request(1,'/api/adventure/restore','POST',{revision:19,targetRevision:18,uid:2})).status,400);
  // Exercise repeated saves across isolated synthetic accounts and enforce storage bounds.
  await admin.query("INSERT INTO arena_league.users SELECT generate_series(3,27)");
  const started=performance.now();
  for(let uid=3;uid<=27;uid++)for(let rev=0;rev<14;rev++){
   assert.equal((await save(uid,rev,rev)).status,200);
  }
  const elapsed=performance.now()-started;
  const summary=await db.prepare("SELECT COUNT(*) AS n,MAX(nrev) AS max_revisions FROM (SELECT uid,COUNT(*) AS nrev FROM adventure_history WHERE uid>=3 GROUP BY uid) grouped").get();
  assert.equal(summary.n,25);assert.equal(summary.max_revisions,10);
  assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM adventure_history WHERE uid>=3").get()).n,250);
  console.log('Synthetic history workload: 350 sequential saves in '+Math.round(elapsed)+'ms (isolated CI, not production capacity)');
  // Failure while archiving must roll back the new adventure revision.
  await admin.query("REVOKE INSERT ON arena_league.adventure_history FROM arena_league_app");
  await assert.rejects(save(1,19,777),/permission denied/);
  assert.equal((await read(1)).value.revision,19);
  assert.equal((await read(1)).value.snapshot.credits,18);
  assert.equal((await db.prepare("SELECT balance FROM secure_wallet WHERE uid=? AND currency='balls'").get(1)).balance,42);
 }finally{if(db)await db.close();await admin.end()}
});
