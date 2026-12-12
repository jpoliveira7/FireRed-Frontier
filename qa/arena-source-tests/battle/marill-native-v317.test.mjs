import assert from 'node:assert/strict';
import {MARILL_CLIPS,marillClip,inspectMarill} from './marill-native-v317.mjs';
import {roster,createFighter} from './teams-v27.mjs';
import './roster-v316.js';
assert.equal(MARILL_CLIPS.length,74);await assert.rejects(inspectMarill(new ArrayBuffer(16)));
for(const mode of ['idle','move','run','charge','guard','intro','win','faint','hit','dodge','jump','rush','attack','wind','strike'])for(const ap of [0,.2,.4,.7,1])for(const kind of ['super','shot','rush'])assert.ok(MARILL_CLIPS.includes(marillClip(mode,{ap,kind,speed:5},ap*2).name));
assert.equal(marillClip('rush',{style:1,ap:.5}).name,'Close Attack - Spinning Tail Swing');
assert.equal(marillClip('attack',{kind:'super',ap:.5}).name,'Ranged Attack - Sustained Burst');
assert.ok(roster.some(x=>x.id===183));assert.ok(roster.some(x=>x.id===7));assert.equal(createFighter(183).name,'Marill');assert.equal(globalThis.ArenaRoster316.permits(7,false),false);assert.equal(globalThis.ArenaRoster316.permits(183,false),true);console.log('Marill clips, combat and curated roster PASS');