import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import pg from 'pg';
import {connectDatabase} from './postgres.mjs';
import {walletBalances,applyWalletEvent} from './secure-economy.mjs';
import {claimVerifiedRankedWin,SECURE_RANKED_WIN_BALLS} from './secure-rewards.mjs';
import {summonWithEarnedBalls} from './secure-summon.mjs';
import roster from './secure-summon-roster.mjs';
import {secureWalletHttp,secureWalletCutoff,isSecureWalletRoute} from './secure-wallet-http.mjs';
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
  // Trusted match records mimic the existing League schema. No client victory report is accepted.
  await admin.query("CREATE TABLE arena_league.results(id TEXT PRIMARY KEY,season TEXT,a INTEGER,b INTEGER,finished BIGINT,ranked INTEGER,winner INTEGER,eligible INTEGER); CREATE TABLE arena_league.reward_log(match_id TEXT,uid INTEGER,coins INTEGER,detail TEXT,PRIMARY KEY(match_id,uid)); GRANT SELECT ON arena_league.results,arena_league.reward_log TO arena_league_app");
  const cutoff=1700000000000;
  async function match(ch,{ranked=1,eligible=1,winner=0,finished=cutoff,logged=true}={}){
   const id=ch.repeat(64);
   await admin.query("INSERT INTO arena_league.results VALUES ($1,'2026-12',1,2,$2,$3,$4,$5)",[id,finished,ranked,winner,eligible]);
   if(logged)await admin.query("INSERT INTO arena_league.reward_log VALUES ($1,1,100,'{}'),($1,2,0,'{}')",[id]);
   return id;
  }
  const win=await match('a');
  const second=await match('b',{winner:1});
  const rejected=[await match('c',{ranked:0}),await match('d',{eligible:0}),await match('e',{winner:-1}),await match('f',{logged:false}),await match('1',{finished:cutoff-1}),'2'.repeat(64),'not-a-match'];
  for(const id of rejected)assert.deepEqual(await claimVerifiedRankedWin(db,1,id,cutoff),{eligible:false});
  assert.deepEqual(await claimVerifiedRankedWin(db,2,win,cutoff),{eligible:false});
  assert.deepEqual(await claimVerifiedRankedWin(db,999,win,cutoff),{eligible:false});
  await assert.rejects(claimVerifiedRankedWin(db,1,win,0),/activation date required/);
  assert.deepEqual(await claimVerifiedRankedWin(db,1,win,cutoff),{eligible:true,applied:true,balanceAfter:SECURE_RANKED_WIN_BALLS});
  assert.deepEqual(await claimVerifiedRankedWin(db,1,win,cutoff),{eligible:true,applied:false,balanceAfter:SECURE_RANKED_WIN_BALLS});
  assert.deepEqual(await claimVerifiedRankedWin(db,2,second,cutoff),{eligible:true,applied:true,balanceAfter:SECURE_RANKED_WIN_BALLS});
  assert.equal((await walletBalances(db,1)).balls,SECURE_RANKED_WIN_BALLS);
  assert.equal((await walletBalances(db,2)).balls,SECURE_RANKED_WIN_BALLS);
  assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM secure_wallet_ledger WHERE source='reward'").get()).n,2);
  const fresh=await match('3');
  const env={ARENA_SECURE_WALLET_ENABLED:'1',ARENA_SECURE_WALLET_SINCE:String(cutoff)};
  const options={db,uid:1,method:'POST',route:'/api/secure-wallet/claim-ranked',body:{matchId:fresh},approved:true,demo:false,limit:()=>true,env,now:cutoff+1};
  assert.equal(secureWalletCutoff({},cutoff),null);
  assert.equal(secureWalletCutoff({...env,ARENA_SECURE_WALLET_SINCE:String(cutoff+10)},cutoff),null);
  assert.equal(isSecureWalletRoute(options.route),true);
  assert.equal(isSecureWalletRoute('/api/secure-wallet/admin'),false);
  for(const [changes,status] of [[{env:{}},503],[{demo:true},503],[{approved:false},403],[{uid:null},401],[{limit:()=>false},429],[{method:'GET'},405],[{body:{matchId:fresh,amount:999999}},400],[{body:{matchId:fresh,uid:2}},400],[{uid:2},409]])assert.equal((await secureWalletHttp({...options,...changes})).status,status);
  assert.deepEqual((await secureWalletHttp({...options,method:'GET',route:'/api/secure-wallet'})).value,{balances:{crystals:70,credits:0,balls:1,energy:0}});
  assert.equal((await secureWalletHttp(options)).value.applied,true);
  assert.equal((await secureWalletHttp(options)).value.applied,false);
  assert.equal((await secureWalletHttp({...options,method:'GET',route:'/api/secure-wallet'})).value.balances.balls,2);

  // Authoritative draw candidate: exact public odds and banners, atomic spend and receipt.
  const summonSql=await readFile(new URL('./secure-summon.sql',import.meta.url),'utf8');
  await admin.query(summonSql);await admin.query(summonSql);
  assert.deepEqual(roster.odds(),{R:58,SR:28,SSR:10,LR:3,LEGEND:1});
  for(const banner of [150,151,384]){
   for(const [p,rank] of [[0,'LEGEND'],[.01,'LR'],[.04,'SSR'],[.14,'SR'],[.42,'R']]){
    assert.equal(roster.draw({count:1,legendId:banner,random:()=>p}).result[0].rank,rank);
   }
   assert.equal(roster.draw({count:1,pity:99,legendId:banner,random:()=>.99}).result[0].id,banner);
   assert.equal(roster.draw({count:10,legendId:banner,random:()=>.99}).result[9].rank,'SR');
  }
  await applyWalletEvent(db,{uid:1,currency:'balls',delta:300,source:'reward',reference:'test:draw-balance'});
  const request={requestId:'a'.repeat(32),banner:150,count:10};
  const before=(await walletBalances(db,1)).balls;
  const draw=await summonWithEarnedBalls(db,1,request);
  assert.equal(draw.applied,true);assert.equal(draw.cost,200);assert.equal(draw.balanceAfter,before-200);
  assert.equal(draw.items.length,10);
  assert.ok(draw.items.some(x=>x.rank!=='R'));
  assert.ok(draw.items.every(x=>roster.bannerPool(150).some(m=>m.id===x.id&&m.rank===x.rank&&m.shiny===x.shiny)));
  assert.deepEqual(await summonWithEarnedBalls(db,1,request),{...draw,applied:false});
  assert.equal((await walletBalances(db,1)).balls,before-200);
  await assert.rejects(summonWithEarnedBalls(db,1,{...request,banner:151}),/conflict/);
  await assert.rejects(summonWithEarnedBalls(db,2,request),/Insufficient/);
  await assert.rejects(summonWithEarnedBalls(db,1,{...request,amount:0}),/Invalid/);
  await assert.rejects(summonWithEarnedBalls(db,1,{...request,requestId:'b'.repeat(32)}),/Insufficient/);
  await admin.query("UPDATE arena_league.secure_summon_state SET pity=99 WHERE uid=1");
  const single={requestId:'c'.repeat(32),banner:384,count:1};
  const legend=await summonWithEarnedBalls(db,1,single);
  assert.deepEqual(legend.items,[{id:384,rank:'LEGEND',shiny:false}]);assert.equal(legend.pity,0);
  const remaining=(await walletBalances(db,1)).balls;
  // Simulate failure after debit: transaction must roll back both ledger and receipt.
  await admin.query('REVOKE INSERT ON arena_league.secure_summon_specimens FROM arena_league_app');
  await assert.rejects(summonWithEarnedBalls(db,1,{...single,requestId:'d'.repeat(32)}),/permission denied/);
  assert.equal((await walletBalances(db,1)).balls,remaining);
  assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM secure_summon_receipts WHERE uid=?").get(1)).n,2);
  assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM secure_wallet_ledger WHERE source='spend' AND reference LIKE 'summon:v1:%'").get()).n,2);
  await assert.rejects(db.exec("DELETE FROM secure_summon_receipts"),/permission denied/);
  console.log('Protected summon QA: exact LR odds, guaranteed ranks, replay, overdraft, account isolation and rollback passed.');
 }finally{if(db)await db.close();await admin.end()}
});
