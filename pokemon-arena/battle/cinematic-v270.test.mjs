import assert from 'node:assert/strict';import {blocksView,effectSignature,accentEffects} from './cinematic-v270.mjs';
assert.equal(blocksView([0,2,6],[0,1,0],[0,1.5,3],.3),true);
assert.equal(blocksView([0,2,6],[0,1,0],[4,1.5,3],.3),false);
assert.equal(blocksView([0,2,6],[0,1,0],[0,1,-2],.3),false);
assert.equal(blocksView([0,2,6],[0,1,0],[0,2,8],.3),false);
assert.equal(blocksView([0,0,0],[0,0,0],[0,0,0],1),false);
assert.equal(effectSignature('electric','super','Trovão'),'thunder');assert.equal(effectSignature('ground','shot','Osso'),'bone');
const types=['electric','fire','water','grass','rock','ground','ice','fighting','psychic','ghost','poison','bug','steel','dragon','fairy','dark','flying','normal'];
let checks=0;for(const type of types)for(const kind of ['basic','bolt','shot','super'])for(const low of [true,false])for(let i=0;i<=20;i++){const out=accentEffects({type,kind,t:i/20,dur:1,x:0,z:0},low);assert.ok(out.sprites.length<=(low?8:18));assert.ok(out.lines.length<=(low?8:18));assert.ok(out.rings.length<=1);for(const v of out.sprites)assert.ok([v.x,v.y,v.z,v.size,v.alpha].every(Number.isFinite)&&v.alpha>=0&&v.alpha<=1);for(const v of out.lines)assert.ok([...v.a,...v.b,v.alpha].every(Number.isFinite));checks++}console.log('Camera obstruction and '+checks+' bounded effect combinations: PASS');