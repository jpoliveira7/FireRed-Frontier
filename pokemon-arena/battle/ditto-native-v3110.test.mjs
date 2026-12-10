import assert from 'node:assert/strict';
import {DITTO_CLIPS,dittoClip,inspectDitto} from './ditto-native-v3110.mjs';
import {createFighter} from './teams-v27.mjs';
import './roster-v316.js';
assert.equal(DITTO_CLIPS.length,42);await assert.rejects(inspectDitto(new ArrayBuffer(16)));
for(const mode of ['idle','move','run','charge','guard','intro','win','faint','hit','dodge','jump','rush','attack','wind','strike'])for(const ap of [0,.2,.4,.7,1])for(const kind of ['super','shot','rush'])assert.ok(DITTO_CLIPS.includes(dittoClip(mode,{ap,kind,speed:5},ap*2).name));
assert.equal(dittoClip('rush',{style:1,ap:.5}).name,'Bouncing Melee Attack');assert.equal(dittoClip('attack',{kind:'super',ap:.5}).name,'Ranged Attack (Loop)');assert.equal(createFighter(132).name,'Ditto');assert.equal(globalThis.ArenaRoster316.permits(132,false),true);assert.equal(globalThis.ArenaRoster316.permits(132,true),false);console.log('Ditto native clips and curated roster PASS');
