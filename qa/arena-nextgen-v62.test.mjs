import test from 'node:test';
import assert from 'node:assert/strict';
import {compactComposition62} from '../pokemon-arena/battle/camera-v36.mjs';
import {rivalStyle62,pick41} from '../pokemon-arena/battle/advanced-ai-v412.mjs';
import {rivalAttackCost} from '../pokemon-arena/battle/combat-balance-v606.mjs';
test('compact portrait composition favors small rival without changing physical model sizes',()=>{let a=compactComposition62(1.7,.4,3,.46),b=compactComposition62(1.7,1.7,3,.46);assert.ok(a.shoulder>b.shoulder&&a.aim>0);assert.ok(compactComposition62(.4,1.7,3,.46).aim<0);});
test('four personalities always obey existing budget',()=>{for(let id=1;id<=4;id++)for(let budget of [0,5,12,25,100])for(let roll of [0,.25,.5,.75,.99]){let a=pick41({label:'Desafio',ai41:{styles:{},style62:rivalStyle62(id)},energyBudget:budget,wind:1,launch:.5,aim:.2},3,true,()=>roll);if(a)assert.ok(rivalAttackCost(a.kind)<=budget);}});
