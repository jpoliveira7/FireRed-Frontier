import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {setTimeout as delay} from 'node:timers/promises';import pg from 'pg';import {readFileSync} from 'node:fs';import {translate} from './postgres.mjs';
assert.equal(translate('SELECT * FROM users WHERE name=?'),'SELECT * FROM users WHERE lower(name)=lower($1)');assert.equal(translate('INSERT OR IGNORE INTO league_inventory VALUES (?,?,?,?)'),'INSERT INTO league_inventory VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING');
const admin=new pg.Client({connectionString:process.env.TEST_ADMIN_URL});await admin.connect();try{await admin.query('CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;');await admin.query(readFileSync(new URL('./postgres-schema.sql',import.meta.url),'utf8'));await admin.query(readFileSync(new URL('./adventure.sql',import.meta.url),'utf8'));await admin.query("ALTER ROLE arena_league_app LOGIN PASSWORD 'test-only-ci-password'");const check=await admin.query("SELECT count(*)::int AS n FROM pg_tables WHERE schemaname='arena_league' AND rowsecurity");assert.equal(check.rows[0].n,15);
await admin.query(readFileSync(new URL('./legacy57.sql',import.meta.url),'utf8'));}finally{await admin.end()}
const url='http://127.0.0.1:18881';let child;async function boot(){child=spawn(process.execPath,[new URL('./server-pg.mjs',import.meta.url).pathname],{env:{...process.env,NODE_ENV:'test',PORT:'18881',DATABASE_URL:process.env.TEST_APP_URL},stdio:'inherit'});for(let i=0;i<100;i++){try{const r=await fetch(url+'/health');if(r.ok){assert.equal((await r.json()).storage,'postgresql');return}}catch{}await delay(100)}throw Error('PG startup failed')}async function stop(){if(!child)return;const p=child;child=null;if(p.exitCode===null&&p.signalCode===null){const exited=new Promise(r=>p.once('exit',r));p.kill();await exited}}
function client(){let cookie='';return async(path,b,expected=200)=>{const r=await fetch(url+'/api/'+path,{method:b===undefined?'GET':'POST',headers:{cookie,'Content-Type':'application/json'},body:b===undefined?undefined:JSON.stringify(b)});const c=r.headers.get('set-cookie');if(c)cookie=c.split(';')[0];const j=await r.json();assert.ok([expected].flat().includes(r.status),JSON.stringify(j));return j}}
try{await boot();const a=client(),b=client(),guest=client();const registered=await a('register',{name:'Postgres_A',password:'postgres-test-pass-1'});assert.match(registered.recoveryCode,/^[a-f0-9]{48}$/);await b('register',{name:'Postgres_B',password:'postgres-test-pass-2'});await guest('register',{name:'postgres_a',password:'postgres-test-pass-3'},409);const room=await a('room',{pokemon:4});await b('join',{pokemon:25,code:room.room});const m=(await a('state')).match;assert.ok(m);await a('action',{match:m.id,action:'heavy'});await delay(650);const hit=(await b('state')).match;assert.ok(hit.fighters[hit.side].hp<96);await a('leave',{});await b('leave',{});await a('queue',{pokemon:4,mode:'ranked'});await b('queue',{pokemon:25,mode:'ranked'});await delay(650);const am=(await a('state')).match,bm=(await b('state')).match;assert.equal(am.id,bm.id);for(let i=0;i<13;i++){await a('state');await b('state');if(i<3){await a('action',{match:am.id,action:'strike'});await b('action',{match:bm.id,action:'strike'})}await delay(1300)}await b('leave',{});assert.equal((await a('state')).profile.coins,450);await a('leave',{});await a('shop',{action:'buy',item:'frame-silver'});await a('shop',{action:'equip',item:'frame-silver'});assert.equal((await a('state')).profile.coins,0);const snapshot={trainerProfile:{name:'João'},owned:[25],party:[25],credits:500,xp:{25:100}};
assert.equal((await a('adventure',{revision:0,snapshot})).revision,1);
await a('adventure',{revision:0,snapshot},409);
assert.equal((await b('adventure')).revision,0);
await a('adventure',{revision:1,snapshot:{...snapshot,credits:-1}},400);
await a('adventure',{revision:1,snapshot:{...snapshot,party:[4]}},400);
assert.equal((await b('adventure/previous')).snapshot,null);

const replacement=spawn(process.execPath,[new URL('./server-pg.mjs',import.meta.url).pathname],{env:{...process.env,NODE_ENV:'test',PORT:'18882',DATABASE_URL:process.env.TEST_APP_URL},stdio:'inherit'});
try{
 await delay(700);
 assert.equal((await fetch('http://127.0.0.1:18882/health')).status,503);
 assert.equal((await fetch(url+'/health')).status,200);
 await stop();await delay(1400);
 assert.equal((await fetch('http://127.0.0.1:18882/health')).status,200);
}finally{replacement.kill();if(replacement.exitCode===null)await new Promise(r=>replacement.once('exit',r))}
await boot();assert.deepEqual((await a('adventure')).snapshot,snapshot);const second=client();
await second('login',{name:'Postgres_A',password:'postgres-test-pass-1'});
const attempts=await Promise.all([a,second].map((device,i)=>device('adventure',{revision:1,snapshot:{...snapshot,credits:600+i}},[200,409])));
assert.equal(attempts.filter(x=>x.revision===2).length,1);
assert.equal(attempts.filter(x=>x.error).length,1);
const saved=await a('adventure');
assert.equal(saved.revision,2);
assert.deepEqual((await second('adventure/previous')).snapshot,snapshot);
assert.equal((await b('adventure/previous')).snapshot,null);
await second('adventure',{revision:2,snapshot});
assert.deepEqual((await a('adventure/previous')).snapshot,saved.snapshot);
assert.equal((await a('adventure')).revision,3);
const after=await a('state');assert.equal(after.profile.wins,1);assert.equal(after.profile.coins,0);assert.equal(after.profile.cosmetics.frame,'frame-silver');assert.ok((await a('shop')).owned.some(x=>x.item==='frame-silver'));await guest('reset-password',{name:'Postgres_A',password:'postgres-new-pass-1',code:registered.recoveryCode});await a('state',undefined,401);assert.equal((await guest('login',{name:'Postgres_A',password:'postgres-new-pass-1'})).profile.wins,1);console.log('PASS PostgreSQL: accounts, case-insensitive uniqueness, ranking, reward, store, restart and password reset')}finally{await stop()}

await import('./migration57.test-pg.mjs');
