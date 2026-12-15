import test from 'node:test';
import assert from 'node:assert/strict';
import {volume725,elementalLaunch725,fallbackCry725,battleMood725,scoreStep725} from '../pokemon-arena/battle/audio-design-v725.mjs';
import {soundRecipe,createBattleAudio} from '../pokemon-arena/battle/audio-v34.mjs';
const types='normal fire water grass electric ice rock ground fighting psychic ghost steel dragon poison bug fairy dark flying'.split(' ');
test('all 18 elemental launches have distinct bounded recipes',()=>{
 const recipes=types.map(type=>soundRecipe('launch',{type,kind:'shot'}));
 assert.equal(new Set(recipes.map(JSON.stringify)).size,18);
 for(const r of recipes)for(const n of r)assert.ok([n.f,n.end,n.d,n.v,n.delay].every(Number.isFinite)&&n.f>0&&n.end>0&&n.d>0&&n.v<=.2);
 assert.ok(elementalLaunch725('ice','super').length>elementalLaunch725('ice','shot').length);
});
test('species without recordings have deterministic individual voices',()=>{
 const ids=[68,80,150,448,658,959];
 assert.equal(new Set(ids.map(id=>JSON.stringify(soundRecipe('cry',{id})))).size,ids.length);
 assert.deepEqual(fallbackCry725(68),fallbackCry725(68));
});
test('score adapts to battle, danger, super and cinematic transitions',()=>{
 assert.equal(battleMood725({}),'battle');assert.equal(battleMood725({playerHP:.2}),'urgent');
 assert.equal(battleMood725({enemyHP:.25}),'urgent');assert.equal(battleMood725({superMove:true}),'climax');
 assert.equal(battleMood725({superMove:true,sequence:true}),'intro');
 assert.ok(scoreStep725(0,'urgent').beat<scoreStep725(0,'battle').beat);
 for(const m of ['intro','battle','urgent','climax'])for(let i=0;i<32;i++)for(const n of scoreStep725(i,m,19).notes)assert.ok(n.f>0&&n.end>0&&n.v<=.03&&n.d>0);
});
test('audio preferences clamp malformed levels and support music independently',()=>{
 assert.equal(volume725(-10),0);assert.equal(volume725(140),1);assert.equal(volume725(35),.35);assert.equal(volume725(NaN,50),.5);
 const a=createBattleAudio({});a.setEnabled(false);a.setMix({fx:20,musicOn:true,musicLevel:70});a.unlock();
 assert.equal(a.stats().enabled,false);assert.equal(a.stats().music,true);assert.equal(a.stats().musicVolume,.7);assert.equal(a.stats().fxVolume,.2);
 a.dispose();assert.equal(a.stats().ready,false);
});
