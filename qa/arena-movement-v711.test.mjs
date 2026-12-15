import test from 'node:test';
import assert from 'node:assert/strict';
import {freeMovement711,moveRate711,dodgeHint711} from '../pokemon-arena/battle/hybrid-combat-v71.mjs';
test('launched projectiles allow player movement while melee, guard and supreme remain committed',()=>{
 assert.ok(freeMovement711(null));for(const kind of ['shot','bolt']){assert.ok(!freeMovement711({kind,launched:false}));assert.ok(freeMovement711({kind,launched:true}));assert.ok(!freeMovement711({kind,launched:true},true));}
 for(const kind of ['basic','rush','guard','super'])assert.ok(!freeMovement711({kind,launched:true,hit:true}));
 assert.equal(moveRate711({launched:true}),.76);assert.equal(moveRate711(null,.2),.84);assert.equal(moveRate711(null),1);
});
test('dodge feedback agrees with available action',()=>{assert.equal(dodgeHint711({attack:{},normal:true,full:false}),'DESVIO DISPONÍVEL');assert.equal(dodgeHint711({attack:{},normal:true,full:true,perfect:true}),'ESQUIVA PERFEITA');assert.equal(dodgeHint711({attack:{},normal:false}),'SEM ESQUIVA')});
