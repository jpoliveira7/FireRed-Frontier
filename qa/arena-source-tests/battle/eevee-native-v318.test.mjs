import assert from 'node:assert/strict';
import {EEVEE_CLIPS,eeveeClip,inspectEevee} from './eevee-native-v318.mjs';
import {roster,createFighter} from './teams-v27.mjs';
import './roster-v316.js';
assert.equal(EEVEE_CLIPS.length,77);await assert.rejects(inspectEevee(new ArrayBuffer(16)));
for(const mode of ['idle','move','run','charge','guard','intro','win','faint','hit','dodge','jump','rush','attack','wind','strike'])for(const ap of [0,.2,.4,.7,1])for(const kind of ['super','shot','rush'])assert.ok(EEVEE_CLIPS.includes(eeveeClip(mode,{ap,kind,speed:5},ap*2).name));
assert.equal(eeveeClip('rush',{style:1,ap:.5}).name,'Leaping Attack');assert.equal(eeveeClip('attack',{kind:'super',ap:.5}).name,'Sustained Ranged Attack');
assert.equal(createFighter(133).name,'Eevee');assert.equal(globalThis.ArenaRoster316.permits(133,false),true);assert.equal(globalThis.ArenaRoster316.permits(133,true),false);console.log('Eevee female native clip and curated roster PASS');