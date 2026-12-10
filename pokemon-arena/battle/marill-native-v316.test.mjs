import assert from 'node:assert/strict';
import {MARILL_CLIPS,marillClip,inspectMarill} from './marill-native-v316.mjs';
import {migrateSquirtle} from '../marill-migration-v316.mjs';
import {roster,createFighter} from './teams-v27.mjs';
assert.equal(MARILL_CLIPS.length,74);await assert.rejects(inspectMarill(new ArrayBuffer(16)));
for(const mode of ['idle','move','run','charge','guard','intro','win','faint','hit','dodge','jump','rush','attack','wind','strike'])for(const ap of [0,.2,.4,.7,1])for(const kind of ['super','shot','rush'])assert.ok(MARILL_CLIPS.includes(marillClip(mode,{ap,kind,speed:5},ap*2).name));
assert.equal(marillClip('rush',{style:1,ap:.5}).name,'Close Attack - Spinning Tail Swing');
assert.equal(marillClip('attack',{kind:'super',ap:.5}).name,'Ranged Attack - Sustained Burst');
const old={owned:[1,7,8],shiny:[7],party:[7,1],xp:{7:1250},ivActive:{7:{iv:[1,2,3,4,5,6],evolved:true}},ivReserve:{7:[{xp:12}]},summoning22:{fragments:{7:2},pending:[{id:7,rank:'R'}]}};const n=migrateSquirtle(old);assert.deepEqual(n.owned,[1,183,8]);assert.deepEqual(n.party,[183,1]);assert.equal(n.xp[183],1250);assert.equal(n.ivActive[183].evolved,false);assert.equal(n.summoning22.fragments[183],2);assert.equal(n.summoning22.pending[0].id,183);assert.deepEqual(migrateSquirtle(n),n);assert.ok(roster.some(x=>x.id===183));assert.ok(!roster.some(x=>x.id===7));assert.equal(createFighter(183).name,'Marill');console.log('Marill clips, roster and save migration PASS');
