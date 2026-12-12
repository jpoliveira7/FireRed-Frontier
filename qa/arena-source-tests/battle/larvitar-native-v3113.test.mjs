import assert from 'node:assert/strict';
import {LARVITAR_CLIPS,larvitarClip,inspectLarvitar} from './larvitar-native-v3113.mjs';
assert.equal(LARVITAR_CLIPS.length,49);await assert.rejects(inspectLarvitar(new ArrayBuffer(16)));
for(const mode of ['idle','move','run','charge','guard','intro','win','faint','hit','dodge','jump','rush','attack','wind','strike'])for(const ap of [0,.2,.4,.7,1])for(const kind of ['super','shot','rush'])assert.ok(LARVITAR_CLIPS.includes(larvitarClip(mode,{ap,kind,speed:5},ap*2).name));
assert.equal(larvitarClip('rush',{style:1,ap:.5}).name,'Close Attack - Jumping Slam');assert.equal(larvitarClip('attack',{kind:'super',ap:.5}).name,'Sustained Ranged Attack - Hold');console.log('Larvitar native mapping PASS');
