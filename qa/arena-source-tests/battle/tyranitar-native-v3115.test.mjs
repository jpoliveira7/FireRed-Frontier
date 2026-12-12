import assert from 'node:assert/strict';
import {TYRANITAR_CLIPS,tyranitarClip,inspectTyranitar} from './tyranitar-native-v3115.mjs';
assert.equal(TYRANITAR_CLIPS.length,46);await assert.rejects(inspectTyranitar(new ArrayBuffer(16)));
for(const mode of ['idle','move','run','charge','guard','intro','win','faint','hit','dodge','jump','rush','attack','wind','strike'])for(const ap of [0,.2,.4,.7,1])for(const kind of ['super','shot','rush'])for(const style of [0,1])assert.ok(TYRANITAR_CLIPS.includes(tyranitarClip(mode,{ap,kind,speed:5,style},ap*2).name));
console.log('Tyranitar native motion PASS');
