import test from 'node:test';
import assert from 'node:assert/strict';
import {adventure} from './adventure.mjs';
import {saveWithHistory} from './adventure-history.mjs';
const sample=credits=>({owned:[1],party:[1],credits,xp:{1:0},trainerProfile:{name:'QA Trainer'}});
function fixture(){
 let row=null,history=[],writes=0,backup;
 const db={async exec(sql){if(sql==='BEGIN IMMEDIATE')backup=structuredClone({row,history,writes});if(sql==='ROLLBACK')({row,history,writes}=backup)},prepare(sql){return {
 async get(uid){assert.equal(uid,1);return row?{...row}:undefined},
 async run(...args){
 if(sql.startsWith('INSERT INTO adventure(')){const [uid,snapshot,updated]=args;if(row)return {changes:0};row={uid,revision:1,snapshot,updated};writes++;return {changes:1}}
 if(sql.startsWith('UPDATE adventure SET')){const [snapshot,updated,uid,revision]=args;if(!row||row.uid!==uid||row.revision!==revision)return {changes:0};row={...row,previous:row.snapshot,snapshot,updated,revision:revision+1};writes++;return {changes:1}}
 if(sql.startsWith('INSERT INTO adventure_history')){const [uid,revision,snapshot,saved_at]=args;if(!history.some(h=>h.revision===revision))history.push({uid,revision,snapshot,saved_at});return {changes:1}}
 if(sql.startsWith('DELETE FROM adventure_history')){history=history.sort((a,b)=>b.revision-a.revision).slice(0,10);return {changes:0}}
 throw Error('Unexpected SQL');
 }}}};
 return {db,state:()=>structuredClone({row,history,writes})}
}
const env={ARENA_ADVENTURE_HISTORY_ENABLED:'1'};
const save=(db,revision,snapshot)=>saveWithHistory(db,1,{revision,snapshot},env);
test('lost response on initial save is acknowledged without additional writes',async()=>{const {db,state}=fixture();const first=await save(db,0,sample(10));const before=state();assert.equal(first.status,200);assert.deepEqual(await save(db,0,sample(10)),first);assert.deepEqual(state(),before)});
test('lost response on later save leaves history unchanged',async()=>{const {db,state}=fixture();await save(db,0,sample(10));const result=await save(db,1,sample(20));const before=state();assert.equal(before.history.length,1);assert.deepEqual(await save(db,1,sample(20)),result);assert.deepEqual(state(),before)});
test('conflicting or older device still receives conflict',async()=>{const {db,state}=fixture();await save(db,0,sample(10));await save(db,1,sample(20));const before=state();assert.equal((await save(db,1,sample(30))).status,409);assert.equal((await save(db,0,sample(20))).status,409);assert.deepEqual(state(),before)});
test('revision overflow rejected with history disabled too',async()=>{const {db,state}=fixture();const result=await adventure(db,1,'POST',{revision:2147483647,snapshot:sample(10)},(status,value)=>({status,value}));assert.equal(result.status,400);assert.equal(state().writes,0)});
