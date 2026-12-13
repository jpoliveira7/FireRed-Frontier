import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'node:net';
import {setTimeout as delay} from 'node:timers/promises';
test('two authenticated players: matchmaking, actions, private room, ranking', {timeout:30000}, async()=>{
 const dir=mkdtempSync(join(tmpdir(),'league-test-'));const listener=createServer();await new Promise(r=>listener.listen(0,'127.0.0.1',r));const port=listener.address().port;await new Promise(r=>listener.close(r));const url='http://127.0.0.1:'+port;
 const child=spawn(process.execPath,[new URL('./server.mjs',import.meta.url).pathname],{env:{...process.env,PORT:String(port),DB_PATH:join(dir,'league.db'),NODE_ENV:'test'},stdio:'inherit'});
 try{
  let ready=false;for(let i=0;i<60;i++){try{ready=(await fetch(url+'/health')).ok;if(ready)break}catch{}await delay(100)}assert.ok(ready);
  function client(){let cookie='';return async(path,b,expected=200)=>{const r=await fetch(url+'/api/'+path,{method:b===undefined?'GET':'POST',headers:{cookie,'Content-Type':'application/json'},body:b===undefined?undefined:JSON.stringify(b)});const c=r.headers.get('set-cookie');if(c)cookie=c.split(';')[0];const j=await r.json();assert.equal(r.status,expected,JSON.stringify(j));return j}}
  const a=client(),b=client(),guest=client();await guest('state',undefined,401);
  const registered=await a('register',{name:'Trainer_A',password:'example-test-pass-1'});assert.match(registered.recoveryCode,/^[a-f0-9]{48}$/);await b('register',{name:'Trainer_B',password:'example-test-pass-2'});
  const snapshot={trainerProfile:{name:'João'},owned:[25],party:[25],credits:220,xp:{25:300},inventory:{rare:8},badges:[1]};
  await guest('adventure',undefined,401);await a('adventure',{snapshot,revision:0,coins:900},400);
  await a('adventure',{snapshot:{...snapshot,credits:-1},revision:0},400);
  assert.equal((await a('adventure',{snapshot,revision:0})).revision,1);
  await a('adventure',{snapshot,revision:0},409);assert.equal((await b('adventure')).revision,0);
  assert.deepEqual((await a('adventure')).snapshot,snapshot);
  assert.equal((await a('adventure',{snapshot,revision:1})).revision,2);await a('adventure',{snapshot,revision:1},409);
  assert.equal((await a('state')).profile.coins,0);
  await a('queue',{pokemon:'constructor',mode:'ranked'},400);
  const room=await a('room',{pokemon:4});assert.ok(room.room);await b('join',{pokemon:25,code:room.room});let am=(await a('state')).match,bm=(await b('state')).match;assert.equal(am.id,bm.id);assert.equal(am.mode,'private');await a('action',{match:am.id,action:'invalid'},409);await a('action',{match:am.id,action:'heavy'});await delay(550);bm=(await b('state')).match;assert.ok(bm.fighters[bm.side].hp<96);
  await a('leave',{});assert.equal((await b('state')).match.result.winner,bm.side);await b('leave',{});
  await a('queue',{pokemon:4,reserve:25,mode:'ranked'},400);const teamRoom=await a('room',{pokemon:4,reserve:25});await b('join',{pokemon:25,code:teamRoom.room},409);await b('join',{pokemon:25,reserve:4,code:teamRoom.room});const tm=(await a('state')).match;assert.equal(tm.teams[tm.side].length,2);await a('action',{match:tm.id,action:'swap'});assert.equal((await a('state')).match.fighters[tm.side].id,25);await a('action',{match:tm.id,action:'swap'},409);await a('leave',{});await b('leave',{});
  await a('queue',{pokemon:4,mode:'ranked'});await b('queue',{pokemon:25,mode:'ranked'});await delay(550);am=(await a('state')).match;bm=(await b('state')).match;assert.equal(am.id,bm.id);assert.equal(am.mode,'ranked');
  for(let i=0;i<13;i++){await a('state');await b('state');if(i<3){await a('action',{match:am.id,action:'strike'});await b('action',{match:bm.id,action:'strike'})}await delay(1300)}
  await b('leave',{});const result=(await a('state')).match.result;assert.equal(result.winner,am.side);assert.equal(result.reward.coins,450);assert.equal((await a('state')).profile.coins,450);assert.equal((await a('ranking')).players[0].name,'Trainer_A');await a('leave',{});assert.equal((await a('state')).profile.coins,450);const ch=await a('championship');assert.equal(ch.profile.streak,1);assert.equal(ch.prizes.at(-1).coins,25000);assert.equal(ch.awards.length,0);await a('claim-season',{season:ch.season},409);const prof=await a('profile');assert.equal(prof.profile.avatar,25);assert.equal(prof.place,1);await a('profile',{avatar:999,title:null},400);await a('profile',{avatar:4,title:'fake'},400);assert.equal((await a('profile',{avatar:4,title:null})).profile.avatar,4);assert.equal((await a('ranking')).players[0].avatar,4);const history=await a('history');assert.equal(history.matches[0].coins,450);assert.equal(history.matches[0].outcome,'win');
  const fixture=new DatabaseSync(join(dir,'league.db'));try{const id=fixture.prepare('SELECT id FROM users WHERE name=?').get('Trainer_A').id;fixture.prepare('INSERT INTO scores(uid,season,rating,points,best,wins) VALUES (?,?,?,?,?,?)').run(id,'2025-01',1200,900,1100,5)}finally{fixture.close()}
  const previous=await a('championship');assert.equal(previous.awards[0].prize.coins,3000);const claim=await a('claim-season',{season:'2025-01'});assert.equal(claim.award.coins,3000);assert.equal(claim.profile.coins,3450);await a('claim-season',{season:'2025-01'},409);assert.equal((await a('state')).profile.coins,3450);const rotated=await a('recovery-code',{password:'example-test-pass-1'});assert.notEqual(rotated.recoveryCode,registered.recoveryCode);await guest('reset-password',{name:'Trainer_A',password:'new-example-pass-1',code:registered.recoveryCode},401);const reset=await guest('reset-password',{name:'Trainer_A',password:'new-example-pass-1',code:rotated.recoveryCode});assert.match(reset.recoveryCode,/^[a-f0-9]{48}$/);await a('state',undefined,401);await guest('reset-password',{name:'Trainer_A',password:'new-example-pass-2',code:rotated.recoveryCode},401);await guest('login',{name:'Trainer_A',password:'example-test-pass-1'},401);assert.equal((await guest('login',{name:'Trainer_A',password:'new-example-pass-1'})).profile.coins,3450);const shop=await guest('shop');assert.equal(shop.tickets,1);assert.ok(shop.owned.some(x=>x.item==='season-gold'));await guest('shop',{action:'equip',item:'frame-legend'},409);await guest('shop',{action:'buy',item:'frame-legend'},409);const bought=await guest('shop',{action:'buy',item:'frame-silver'});assert.equal(bought.coins,3000);await guest('shop',{action:'buy',item:'frame-silver'},409);const summoned=await guest('shop',{action:'summon',item:'shiny-pikachu'});assert.equal(summoned.tickets,0);assert.equal(summoned.coins,3000);await guest('shop',{action:'summon',item:'shiny-charizard'},409);await guest('shop',{action:'equip',item:'shiny-pikachu'});await guest('shop',{action:'equip',item:'frame-silver'});const cosmetics=(await guest('state')).profile.cosmetics;assert.equal(cosmetics.avatar,'shiny-pikachu');assert.equal(cosmetics.frame,'frame-silver');
 }finally{child.kill();await new Promise(r=>child.once('exit',r));rmSync(dir,{recursive:true,force:true})}
});
