import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {openSponsorWallet} from '../server-preview/sponsor-wallet-v739.mjs';
import {openSponsorGateway,signSandboxEvent,POLICY_VERSION} from '../server-preview/sponsor-gateway-v737.mjs';
function setup(t){const dir=mkdtempSync(join(tmpdir(),'wallet739-')),path=join(dir,'preview.sqlite'),key=randomBytes(32),handles=[];let time=Date.UTC(2026,0,1,12),id=0;
 const options={mode:'sandbox',secret:key,now:()=>time,getEligibility:()=>({audience:'adult',policyVersion:POLICY_VERSION,noticeAcknowledged:true,blocked:false})};
 const open=(factory=openSponsorWallet)=>{const h=factory(path,options);handles.push(h);return h};
 const event=(a,account='a')=>signSandboxEvent(key,{attempt:a.id,event:'e-'+(++id),account,offer:a.offer,completedAt:time,placement:'arena-reward-preview'});
 t.after(()=>{for(const h of handles)h.close();rmSync(dir,{recursive:true,force:true})});return {open,event,path,advance:n=>time+=n};
}
const zero={yen:0,energy:0,ball:0};
test('only signed verified grants credit fixed amounts, exactly once across connections',async t=>{
 const f=setup(t),w=f.open(),other=f.open();assert.deepEqual(w.balance('a'),{preview:true,spendable:false,totals:zero});assert.equal(w.balance(''),null);
 w.preference('a',true);let a=w.begin('a','yen');assert.equal(await w.claim(null),false);assert.equal(await w.claim(f.event(a,'b')),false);
 const receipt=f.event(a);const r=await Promise.all([w.claim(receipt),other.claim(receipt)]);assert.equal(r.filter(Boolean).length,1);assert.deepEqual(other.balance('a').totals,{...zero,yen:100});
 for(const offer of ['energy','ball']){a=w.begin('a',offer);assert.ok(await w.claim(f.event(a)))}
 assert.deepEqual(w.balance('a').totals,{yen:100,energy:1,ball:1});assert.deepEqual(other.balance('b').totals,zero);assert.equal(w.begin('a','ball'),null);assert.deepEqual(w.reconcile(),{ok:true,missing:0,mismatched:0});
});
test('existing verified preview grants backfill once and persist',async t=>{
 const f=setup(t),g=f.open(openSponsorGateway);g.preference('a',true);const a=g.begin('a','yen');assert.ok(await g.claim(f.event(a)));const w=f.open(),again=f.open();assert.equal(w.balance('a').totals.yen,100);assert.equal(again.balance('a').totals.yen,100);assert.ok(again.reconcile().ok);
});
test('wallet failure rolls back the grant and can safely retry',async t=>{
 const f=setup(t),w=f.open(),db=new DatabaseSync(f.path);t.after(()=>db.close());
 db.exec("CREATE TRIGGER test_fail BEFORE INSERT ON preview_wallet_entries BEGIN SELECT RAISE(ABORT,'test failure'); END;");
 w.preference('a',true);const a=w.begin('a','yen'),receipt=f.event(a);await assert.rejects(w.claim(receipt),/test failure/);assert.equal(w.status('a').used.yen,0);assert.equal(w.balance('a').totals.yen,0);
 db.exec('DROP TRIGGER test_fail');assert.ok(await w.claim(receipt));assert.equal(w.balance('a').totals.yen,100);assert.ok(w.reconcile().ok);
});
test('cancelled or withdrawn claims never credit, daily reset does not erase historical credits',async t=>{
 const f=setup(t),w=f.open();w.preference('a',true);let a=w.begin('a','yen');assert.ok(w.cancel('a',a.id));assert.equal(await w.claim(f.event(a)),false);a=w.begin('a','yen');w.preference('a',false);assert.equal(await w.claim(f.event(a)),false);w.preference('a',true);a=w.begin('a','yen');assert.ok(await w.claim(f.event(a)));f.advance(86400000);assert.equal(w.status('a').used.yen,0);assert.equal(w.balance('a').totals.yen,100);
});
test('reconciliation flags tampering without silently repairing it',async t=>{
 const f=setup(t),w=f.open();w.preference('a',true);const a=w.begin('a','yen');assert.ok(await w.claim(f.event(a)));const db=new DatabaseSync(f.path);try{db.exec('UPDATE preview_wallet_entries SET amount=999');assert.deepEqual(w.reconcile(),{ok:false,missing:0,mismatched:1})}finally{db.close()}
});
test('in-memory wallet rejected',()=>assert.throws(()=>openSponsorWallet(':memory:'),/Persistent/));
