import {connectDatabase} from './postgres.mjs';
import {readBeta,importBeta,legacyHistory} from './legacy57.mjs';
import assert from 'node:assert/strict';
process.env.DATABASE_URL=process.env.TEST_APP_URL;process.env.NODE_ENV='test';
const db=await connectDatabase();
try{
 const make=async name=>(await db.prepare("INSERT INTO users(name,salt,hash) VALUES(?,'demo','demo')").run(name)).lastInsertRowid;
 const a=await make('Legacy57_A'),b=await make('Legacy57_B'),c=await make('Legacy57_C');
 const profile={id:77,name:'Legacy_Player',coins:50,points:632,season:'2026-12',rating:1012,wins:4,losses:1,draws:0,streak:3,best_streak:3,best:640,avatar:25,title:null};
 const remote={state:{profile},shop:{coins:50,tickets:2,owned:[{item:'frame-silver'}],equipped:{frame:'frame-silver'}},history:{matches:[{id:'one'}]}};
 const source=await readBeta('a'.repeat(64),async url=>({ok:true,json:()=>remote[url.split('/').pop()]}));
 await assert.rejects(readBeta('bad'));
 await assert.rejects(readBeta('a'.repeat(64),async()=>({status:401})));
 await db.prepare('UPDATE users SET coins=1 WHERE id=?').run(c);
 await assert.rejects(importBeta(db,c,source),/progresso/);
 await importBeta(db,a,source);
 await assert.rejects(importBeta(db,b,source),/participou/);
 await assert.rejects(importBeta(db,a,source),/participou/);
 assert.equal((await db.prepare('SELECT coins FROM users WHERE id=?').get(a)).coins,50);
 assert.equal((await db.prepare('SELECT points FROM scores WHERE uid=?').get(a)).points,632);
 assert.equal((await db.prepare('SELECT tickets FROM league_wallet WHERE uid=?').get(a)).tickets,2);
 assert.equal((await db.prepare('SELECT item FROM league_equipped WHERE uid=?').get(a)).item,'frame-silver');
 assert.equal((await legacyHistory(db,a,[])).length,1);
 assert.equal((await legacyHistory(db,c,[])).length,0);
 console.log('PASS migration, isolation, duplicate rejection and rollback')
}finally{await db.close()}
