import assert from 'node:assert/strict';
import {DRATINI_CLIPS,dratiniClip,inspectDratini} from './dratini-native-v319.mjs';
import {createFighter} from './teams-v27.mjs';
import './roster-v316.js';
assert.equal(DRATINI_CLIPS.length,74);await assert.rejects(inspectDratini(new ArrayBuffer(16)));
for(const mode of ['idle','move','run','charge','guard','intro','win','faint','hit','dodge','jump','rush','attack','wind','strike'])for(const ap of [0,.2,.4,.7,1])for(const kind of ['super','shot','rush'])assert.ok(DRATINI_CLIPS.includes(dratiniClip(mode,{ap,kind,speed:5},ap*2).name));
assert.equal(dratiniClip('rush',{style:1,ap:.5}).name,'Close Attack - Tail Sweep');assert.equal(dratiniClip('attack',{kind:'super',ap:.5}).name,'Sustained Ranged Attack - Hold');assert.equal(createFighter(147).name,'Dratini');assert.equal(globalThis.ArenaRoster316.permits(147,false),true);assert.equal(globalThis.ArenaRoster316.permits(147,true),false);console.log('Dratini native clips and curated roster PASS');
