import test from 'node:test';
import assert from 'node:assert/strict';
import {createIngressGuard,createBodyGate,saveIntegritySignals} from './security-guard.mjs';
test('rate limiter isolates keys and bounds memory even under rotating identities',()=>{
 let now=1000;
 const g=createIngressGuard({windowMs:100,maxKeys:2,clock:()=>now});
 assert.equal(g.allow('one',2),true);assert.equal(g.allow('one',2),true);assert.equal(g.allow('one',2),false);
 assert.equal(g.allow('two',2),true);assert.equal(g.allow('three',2),false);assert.equal(g.size(),2);
 now+=100;
 assert.equal(g.allow('three',2),true);assert.equal(g.size(),1);
 assert.equal(g.allow('one',2),true);assert.equal(g.allow('bad',0),false);
 assert.equal(g.allow('x'.repeat(161),2),false);
});
test('integrity signals detect suspicious structures without judging offline progression',()=>{
 const normal={owned:[1,25],party:[25],balls:999999999,exp373:999999999,credits:Number.MAX_SAFE_INTEGER};
 assert.deepEqual(saveIntegritySignals(normal),[]);
 const suspect={...normal,owned:[1,1],party:[1,1],balls:-1,exp373:1000000000};
 assert.deepEqual(saveIntegritySignals(suspect),['duplicate_owned','duplicate_party','resource_out_of_bounds:balls','resource_out_of_bounds:exp373']);
 assert.deepEqual(saveIntegritySignals({owned:[1],party:[1]}),[]);
 assert.deepEqual(saveIntegritySignals({balls:'10'}),['resource_out_of_bounds:balls']);
 assert.deepEqual(saveIntegritySignals(null),['invalid_snapshot']);
 assert.equal(suspect.balls,-1);
});

test('concurrent ingress gate is bounded and recovers after failures',async()=>{
 const gate=createBodyGate(64);
 const slots=Array.from({length:64},()=>gate.acquire());
 assert.equal(gate.active(),64);assert.ok(slots.every(Boolean));assert.equal(gate.acquire(),null);
 slots[0]();slots[0]();assert.equal(gate.active(),63);
 const next=gate.acquire();assert.ok(next);next();
 for(const release of slots)release();
 assert.equal(gate.active(),0);assert.equal(gate.peak(),64);
 for(let i=0;i<10000;i++){const release=gate.acquire();assert.ok(release);try{if(i%2===0)throw Error('test')}catch{}finally{release()}}
 assert.equal(gate.active(),0);
});
