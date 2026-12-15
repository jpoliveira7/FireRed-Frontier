import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import pg from 'pg';
import {connectDatabase} from './postgres.mjs';
import {walletBalances,applyWalletEvent} from './secure-economy.mjs';
test('server-owned wallet ledger on disposable PostgreSQL',async()=>{
 const url=new URL(process.env.DATABASE_URL||'');
 assert.equal(process.env.NODE_ENV,'test');
 assert.ok(['localhost','127.0.0.1'].includes(url.hostname));
 assert.equal(url.pathname,'/arena_wallet_test');
 const admin=new pg.Client({connectionString:url.href});
 await admin.connect();
 let db;
 try{
  await admin.query("CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE arena_league_app NOLOGIN; CREATE SCHEMA arena_league; CREATE TABLE arena_league.users(id INTEGER PRIMARY KEY); INSERT INTO arena_league.users VALUES (1),(2); CREATE TABLE arena_league.adventure(uid INTEGER PRIMARY KEY,snapshot TEXT); INSERT INTO arena_league.adventure VALUES (1,'{\"credits\":999999999,\"crystals\":999999999}'); GRANT USAGE ON SCHEMA arena_league TO arena_league_app; GRANT SELECT,UPDATE ON arena_league.users TO arena_league_app");
  const sql=await readFile(new URL('./secure-economy.sql',import.meta.url),'utf8');
  await admin.query(sql);await admin.query(sql);
  const rights=await admin.query("SELECT relname,relrowsecurity,has_table_privilege('anon',oid,'SELECT') AS anon_read,has_table_privilege('authenticated',oid,'SELECT') AS auth_read,has_table_privilege('arena_league_app',oid,'DELETE') AS app_delete,has_table_privilege('arena_league_app',oid,'UPDATE') AS app_update FROM pg_class WHERE relnamespace='arena_league'::regnamespace AND relname IN ('secure_wallet','secure_wallet_ledger')");
  assert.equal(rights.rows.length,2);
  for(const x of rights.rows){assert.equal(x.relrowsecurity,true);assert.equal(x.anon_read,false);assert.equal(x.auth_read,false);assert.equal(x.app_delete,false);assert.equal(x.app_update,x.relname==='secure_wallet')}
  db=await connectDatabase();await db.exec('SET ROLE arena_league_app');
  assert.deepEqual(await walletBalances(db,1),{crystals:0,credits:0,balls:0,energy:0});
  const purchase={uid:1,currency:'crystals',delta:100,source:'purchase',reference:'test:receipt-1'};
  assert.deepEqual(await applyWalletEvent(db,purchase),{applied:true,balanceAfter:100});
  assert.deepEqual(await applyWalletEvent(db,purchase),{applied:false,balanceAfter:100});
  for(const changed of [{uid:2},{delta:200},{currency:'credits'}])await assert.rejects(applyWalletEvent(db,{...purchase,...changed}),/reference conflict/);
  const spend={uid:1,currency:'crystals',delta:-30,source:'spend',reference:'test:spend-1'};
  assert.deepEqual(await applyWalletEvent(db,spend),{applied:true,balanceAfter:70});
  assert.deepEqual(await applyWalletEvent(db,spend),{applied:false,balanceAfter:70});
  await assert.rejects(applyWalletEvent(db,{...spend,delta:-71,reference:'test:overspend'}),/out of range/);
  await assert.rejects(applyWalletEvent(db,{...purchase,delta:1000000000,reference:'test:overflow'}),/out of range/);
  await assert.rejects(applyWalletEvent(db,{...purchase,uid:999,reference:'test:missing'}),/Invalid account/);
  for(const changed of [{delta:0},{delta:-1},{currency:'unknown'},{source:'client'},{reference:''}])await assert.rejects(applyWalletEvent(db,{...purchase,...changed}),/Invalid wallet event/);
  assert.equal((await walletBalances(db,1)).crystals,70);
  assert.equal((await walletBalances(db,2)).crystals,0);
  assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM secure_wallet_ledger').get()).n,2);
  await assert.rejects(db.exec("UPDATE secure_wallet_ledger SET delta=1"),/permission denied/);
  await assert.rejects(db.exec("DELETE FROM secure_wallet_ledger"),/permission denied/);
  assert.equal((await admin.query('SELECT snapshot FROM arena_league.adventure WHERE uid=1')).rows[0].snapshot,'{"credits":999999999,"crystals":999999999}');
 }finally{if(db)await db.close();await admin.end()}
});
