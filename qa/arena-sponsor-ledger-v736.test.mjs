import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openSponsorLedger} from '../server-preview/sponsor-ledger-v736.mjs';
function fixture(t){const dir=mkdtempSync(join(tmpdir(),'sponsor-')),path=join(dir,'test.sqlite');let time=Date.UTC(2026,0,1,12),seq=0;const receipts=new Map(),handles=[];
 const open=(verifyReceipt=async r=>receipts.get(r))=>{const m=openSponsorLedger(path,{now:()=>time,verifyReceipt});handles.push(m);return m};
 const m=open();t.after(()=>{for(const x of handles)x.close();rmSync(dir,{recursive:true,force:true})});
 const proof=(a,account='a',patch={})=>{const key='token-'+(++seq);receipts.set(key,{attempt:a.id,event:'event-'+seq,account,offer:a.offer,completedAt:time,...patch});return key};
 return {m,open,proof,advance:n=>time+=n};
}
test('default deny; authenticated completion, concurrent replay and server-set amount',async t=>{const {m,open,proof}=fixture(t);assert.equal(m.begin('a','yen'),null);m.preference('a',true);const a=m.begin('a','yen');assert.ok(a);assert.equal(m.begin('a','ball'),null);assert.equal(await m.claim('forged'),false);assert.equal(await m.claim(proof(a,'b')),false);assert.equal(await m.claim(proof(a,'a',{offer:'ball'})),false);const token=proof(a,'a',{amount:999999});const results=await Promise.all([m.claim(token),open().claim(token)]);assert.equal(results.filter(Boolean).length,1);assert.equal(m.status('a').used.yen,1)});
test('cancel, wrong owner, revoked preference and expiry',async t=>{const {m,proof,advance}=fixture(t);m.preference('a',true);let a=m.begin('a','ball');assert.equal(m.cancel('b',a.id),false);assert.ok(m.cancel('a',a.id));assert.equal(await m.claim(proof(a)),false);a=m.begin('a','ball');m.preference('a',false);assert.equal(await m.claim(proof(a)),false);m.preference('a',true);a=m.begin('a','ball');advance(300000);assert.equal(await m.claim(proof(a)),false);assert.ok(m.begin('a','ball'))});
test('persistent cap across database connections, unique provider event and UTC rollover',async t=>{const {m,open,proof,advance}=fixture(t);m.preference('a',true);const a=m.begin('a','ball');assert.ok(await m.claim(proof(a,'a',{event:'once'})));const other=open();assert.equal(other.begin('a','ball'),null);const b=other.begin('a','yen');assert.equal(await other.claim(proof(b,'a',{event:'once'})),false);assert.ok(await other.claim(proof(b)));advance(86400000);assert.equal(other.status('a').used.ball,0);assert.ok(other.begin('a','ball'))});
test('invalid input, verifier unavailable and stale or future timestamps',async t=>{const {m,proof,open}=fixture(t);assert.equal(m.preference('',true),false);m.preference('a',true);assert.equal(m.begin('a','__proto__'),null);const a=m.begin('a','energy');assert.equal(await open(async()=>{throw Error('offline')}).claim('token'),false);assert.equal(await m.claim(proof(a,'a',{completedAt:0})),false);assert.equal(await m.claim(proof(a,'a',{completedAt:Date.UTC(2027,0,1)})),false);assert.ok(await m.claim(proof(a)))});
test('pending attempt crossing midnight cannot grant',async t=>{const {m,proof,advance}=fixture(t);m.preference('a',true);advance(12*3600000-1000);const a=m.begin('a','energy');advance(2000);assert.equal(await m.claim(proof(a)),false)});
