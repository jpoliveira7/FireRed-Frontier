import assert from 'node:assert/strict';
import {LUCARIO_CLIPS,inspectLucario,lucarioClip} from './lucario-native-v3118.mjs';
import {roster} from './teams-v27.mjs';
assert.equal(LUCARIO_CLIPS.length,49);assert.equal(new Set(LUCARIO_CLIPS).size,49);
await assert.rejects(inspectLucario(new ArrayBuffer(16)));
for(const mode of ['idle','move','run','charge','guard','intro','win','faint','hit','dodge','jump','rush','attack','wind','strike'])for(const ap of [0,.2,.4,.7,1])for(const kind of ['super','shot','rush'])for(const style of [0,1])assert.ok(LUCARIO_CLIPS.includes(lucarioClip(mode,{ap,kind,speed:5,style},ap*2).name));
assert.deepEqual(roster.find(p=>p.id===448).types,['fighting','steel']);
console.log('Lucario native motion PASS');
