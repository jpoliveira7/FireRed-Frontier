import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('./game.html',import.meta.url),'utf8');
const m=html.match(/\/\* SPECIAL-TRAINING-365 \*\/([\s\S]*?)\/\* END-SPECIAL-TRAINING-365 \*\//);assert.ok(m);const api=vm.runInNewContext(m[1]+';({trainingQuote365,applyTraining365,normalizeTraining365})');const date='2026-12-11';const fresh=()=>({owned:[25],xp:{25:0},credits:1000});
test('credit purchases disabled; no resources or XP change',()=>{for(const tier of [0,1,2,7]){const s=fresh(),before=JSON.stringify(s);assert.equal(api.trainingQuote365(s,25,1000,tier,date).ready,false);assert.equal(api.applyTraining365(s,25,1000,tier,date),false);assert.equal(JSON.stringify(s),before)}});
