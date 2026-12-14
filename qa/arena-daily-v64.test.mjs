import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyDay,dailyOpponent,canClaim,dailyReward,validVictory,DAY_MS} from '../pokemon-arena/daily/daily-v64.mjs';
test('UTC day boundaries and rotation',()=>{assert.equal(dailyDay(DAY_MS-1),0);assert.equal(dailyDay(DAY_MS),1);assert.notEqual(dailyOpponent(0),dailyOpponent(1));assert.equal(dailyOpponent(0),dailyOpponent(19))});
test('reward is five times normal XP and three times normal balls',()=>{const r=dailyReward(null,100,100);assert.equal(r.xp,5*100);assert.equal(r.balls,3*10);assert.equal(r.state.claimedDay,100)});
test('single reward per day, rollback and old battle blocked',()=>{const r=dailyReward(null,100,100);assert.equal(dailyReward(r.state,100,100).ok,false);assert.equal(canClaim(r.state,99),false);assert.equal(dailyReward(r.state,101,102).ok,false);assert.equal(dailyReward(r.state,101,101).ok,true)});
test('only strict valid victory',()=>{const r={result:1,hp:.4,enemyHp:0,seconds:90};assert.equal(validVictory(r),true);for(const q of [{result:0},{hp:0},{hp:2},{enemyHp:.1},{seconds:91},{seconds:NaN}])assert.equal(validVictory({...r,...q}),false)});
