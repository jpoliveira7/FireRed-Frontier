import assert from 'node:assert/strict';
import {SUDOWOODO_CLIPS,sudowoodoClip,inspectSudowoodo} from './sudowoodo-native-v3112.mjs';
assert.equal(SUDOWOODO_CLIPS.length,46);await assert.rejects(inspectSudowoodo(new ArrayBuffer(16)));
for(const mode of ['idle','move','run','charge','guard','intro','win','faint','hit','dodge','jump','rush','attack','wind','strike'])for(const ap of [0,.2,.4,.7,1])for(const kind of ['super','shot','rush'])assert.ok(SUDOWOODO_CLIPS.includes(sudowoodoClip(mode,{ap,kind,speed:5},ap*2).name));
assert.equal(sudowoodoClip('rush',{style:1,ap:.5}).name,'Attack - Spinning Strike');assert.equal(sudowoodoClip('attack',{kind:'super',ap:.5}).name,'Ranged Attack 2 - Hold');console.log('Sudowoodo native mapping PASS');
