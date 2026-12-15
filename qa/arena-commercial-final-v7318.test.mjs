import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createSQLiteStore} from '../server/arena-commercial/sqlite-store.mjs';
import {backupDocument,restorePolicy,exportBackup,restoreBackup} from '../server/arena-commercial/backup.mjs';
import {editCampaign} from '../server/arena-commercial/dashboard.mjs';
import {RELEASE_POLICY} from '../pokemon-arena/ads/commercial-launch-v7314.mjs';
const p={...RELEASE_POLICY,allowedHosts:['example.com']};
const form=new URLSearchParams({id:'s1',name:'Fictício',title:'Teste',description:'Teste',destination:'https://example.com/info',start:'2026-12-15T12:00',end:'2026-12-16T12:00',originalId:''});
test('visual editor validates and removes campaigns',()=>{
 const next=editCampaign(p,form);assert.equal(next.campaigns.length,1);assert.equal(next.campaigns[0].start,Date.parse('2026-12-15T12:00Z'));
 assert.throws(()=>editCampaign(next,form));const bad=new URLSearchParams(form);bad.set('start','2026-02-30T12:00');assert.throws(()=>editCampaign(p,bad));
 bad.set('start','2026-12-15T12:00');bad.set('destination','https://other.example/');assert.throws(()=>editCampaign(p,bad));
 assert.equal(editCampaign(next,new URLSearchParams({id:'s1'}),true).campaigns.length,0);
});
test('SQLite transactions, restart persistence and safe backup restoration',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'arena-final-'));const file=join(dir,'state.db'),backup=join(dir,'backup.json');let store=createSQLiteStore(file);
 try{
  assert.equal((await store.read()).revision,0);await store.change(0,()=>editCampaign(p,form));await assert.rejects(store.change(0,()=>p),/revision-conflict/);
  const client=async(path,method,data)=>method==='PUT'?store.change(data.revision,()=>data.policy):store.read();
  await exportBackup(client,backup);await store.stop();store.close();store=createSQLiteStore(file);
  assert.equal((await store.read()).revision,2);assert.equal((await store.read()).history.length,2);
  const restored=await restoreBackup(client,backup,2);assert.equal(restored.policy.campaigns.length,1);assert.equal(restored.policy.emergencyStop,true);assert.equal(restored.policy.releaseApproved,false);
  assert.throws(()=>restorePolicy({schema:2}));assert.equal(backupDocument(restored).sourceRevision,3);
 }finally{store.close();await rm(dir,{recursive:true,force:true})}
});
