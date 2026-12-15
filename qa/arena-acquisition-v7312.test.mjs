import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PACKAGES,createProposal,rankLead,CHECKLIST} from '../tools/arena-commercial/acquisition.mjs';
import {DISABLED_CONFIG,selectSponsor} from '../pokemon-arena/ads/direct-sponsors-v7310.mjs';
const input={company:'Empresa fictícia',packageId:'trial',price:2500,days:7};
test('packages are indicative fixed-fee offers',()=>{assert.equal(PACKAGES.length,3);assert.ok(PACKAGES.every(p=>Number.isSafeInteger(p.price)&&p.days>0))});
test('draft remains conditional, non-binding and cannot activate ads',()=>{const p=createProposal(input);assert.equal(p.status,'draft');assert.equal(p.canActivate,false);assert.match(p.body,/Não garantimos impressões/);assert.match(p.body,/direitos comerciais necessários/);assert.match(p.body,/não vinculativa/);assert.equal(selectSponsor(DISABLED_CONFIG),null)});
test('bad company, price, duration and package are rejected',()=>{for(const patch of [{company:''},{company:'abc\nheader'},{price:-1},{price:1.2},{days:366},{days:0},{packageId:'bad'}])assert.throws(()=>createProposal({...input,...patch}))});
test('lead scoring is bounded and requires review',()=>{assert.deepEqual(rankLead({category:'loja-tcg',fit:5,local:5,interest:5}),{score:100,reviewRequired:true});assert.equal(rankLead({category:'outro'}).score,0);assert.throws(()=>rankLead({category:'outro',fit:6}));assert.throws(()=>rankLead({category:'invalid'}));assert.ok(CHECKLIST.length>=5)});
