import assert from 'node:assert/strict';
import {PACHIRISU_CLIPS,pachirisuClip,inspectPachirisu} from './pachirisu-native-v3114.mjs';
assert.equal(PACHIRISU_CLIPS.length,49);await assert.rejects(inspectPachirisu(new ArrayBuffer(16)));
for(const mode of ['idle','move','run','charge','guard','intro','win','faint','hit','dodge','jump','rush','attack','wind','strike'])for(const ap of [0,.2,.4,.7,1])for(const kind of ['super','shot','rush'])for(const style of [0,1])assert.ok(PACHIRISU_CLIPS.includes(pachirisuClip(mode,{ap,kind,speed:5,style},ap*2).name));
console.log('Pachirisu native motion PASS');
