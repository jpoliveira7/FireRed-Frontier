import {test} from 'node:test';
import assert from 'node:assert/strict';
import {selectSponsor,mountSponsor,DISABLED_CONFIG} from '../pokemon-arena/ads/direct-sponsors-v7310.mjs';
import {normalizeLedger,validateCampaign} from '../tools/arena-commercial/ledger.mjs';
const campaign={id:'a',name:'Fictício',title:'Title',description:'Text',destination:'https://example.com/info',start:10,end:20};
const config={enabled:true,rightsApproved:true,contractApproved:true,allowedHosts:['example.com'],campaigns:[campaign]};
test('refuse ambiguous links, credentials, local or numeric destinations',()=>{
 for(const destination of ['https://example.com/?','https://example.com/#','https://example.com\\info','https://example.com/a b',' https://example.com/','https://user@example.com/','https://127.0.0.1/','https://localhost/','https://router.local/','https://[::1]/']){
  const host=(()=>{try{return new URL(destination).hostname}catch{return 'example.com'}})();
  assert.equal(selectSponsor({...config,allowedHosts:[host],campaigns:[{...campaign,destination}]},15),null,destination);
 }
 assert.equal(selectSponsor(config,15).id,'a');
});
test('reject controls, oversized config and invalid window',()=>{
 for(const name of ['bad\ntext','bad\u202etext'])assert.equal(selectSponsor({...config,campaigns:[{...campaign,name}]},15),null);
 assert.equal(selectSponsor({...config,campaigns:Array(501).fill(campaign)},15),null);
 assert.equal(selectSponsor({...config,allowedHosts:Array(101).fill('example.com')},15),null);
 assert.equal(selectSponsor(config,20),null);assert.equal(selectSponsor(DISABLED_CONFIG,15),null);
});
const row={id:'a',sponsor:'Fictício',title:'Teste',stage:'proposal',start:'2026-12-15',end:'2026-12-20',quoted:0,received:0};
test('ledger rejects ambiguous ids and control characters without mutating state',()=>{
 for(const patch of [{id:' a'},{id:'a/b'},{sponsor:'A\nB'},{title:'A\u202eB'}])assert.throws(()=>validateCampaign({...row,...patch}));
 assert.throws(()=>normalizeLedger({schema:1,campaigns:Array(1)}));
 assert.equal(validateCampaign(row).id,'a');
});
