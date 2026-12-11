import assert from 'node:assert/strict';
import {gear337 as gear,directDamage337 as damage} from './equipment-v337.mjs';
for(const [key,level,a,s,d,e] of [['brace',1,1.1,1,1,1],['lens',1,1,1.1,1,1],['vest',1,1,1,1.1,1],['veil',1,1,1,1,1.1],['band',10,1.06,1.06,1,1],['shield',20,1,1,1.06,1.06]]){const g=gear(key,level);assert.deepEqual(g,{atk:a,spa:s,def:d,spd:e});assert.equal(damage(100,{gear337:g},null,false),Math.round(100*a));assert.equal(damage(100,{gear337:g},null,true),Math.round(100*s));assert.equal(damage(100,null,{gear337:g},false),Math.round(100/d));assert.equal(damage(100,null,{gear337:g},true),Math.round(100/e));}
assert.equal(gear('band',9).atk,1);assert.equal(gear('shield',19).spd,1);assert.equal(gear('__proto__',100).atk,1);assert.equal(damage(0,{gear337:gear('brace',1)},null),0);assert.equal(damage(100,null,null),100);
console.log('Equipment checks passed');
