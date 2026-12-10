import assert from 'node:assert/strict';
import {CHARMANDER_CLIPS,charmanderClip,inspectCharmander} from './charmander-native-v315.mjs';
assert.equal(CHARMANDER_CLIPS.length,50);
await assert.rejects(inspectCharmander(new ArrayBuffer(16)));
for(const mode of ['idle','move','run','charge','guard','intro','win','faint','hit','dodge','jump','rush','attack','wind','strike'])for(const ap of [0,.2,.4,.7,1])for(const kind of ['super','shot','rush'])assert.ok(CHARMANDER_CLIPS.includes(charmanderClip(mode,{ap,kind,speed:5},ap*2).name));
assert.equal(charmanderClip('rush',{style:1,ap:.5}).name,'Spinning Tail Sweep');
assert.equal(charmanderClip('attack',{kind:'super',ap:.5}).name,'Sustained Breath Attack');
console.log('Charmander native clip routing PASS');
