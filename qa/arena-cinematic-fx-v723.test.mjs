import test from 'node:test';
import assert from 'node:assert/strict';
import {contactFX723} from '../pokemon-arena/battle/contact-fx-v723.mjs';
import {projectilePieces62,shotList62} from '../pokemon-arena/battle/projectile-v62.mjs';
const types='fire water grass electric ice rock ground fighting psychic ghost steel dragon poison bug fairy normal dark flying'.split(' ');
const hit={actual:true,x:0,z:0,fromX:-1,fromZ:0,t:.15,loss:20,maxHP:100,melee:true};
test('all 18 types yield distinct bounded finite contact geometry',()=>{
 const outputs=types.map(type=>contactFX723({...hit,type},{height:1.2,width:.8}));
 assert.ok(new Set(outputs.map(o=>JSON.stringify(o.particles))).size>=16);
 for(const o of outputs){assert.equal(o.particles.length,7);assert.equal(o.rings.length,12);assert.ok(o.particles.every(p=>[p.x,p.y,p.z,p.size,p.stretch,p.alpha].every(Number.isFinite)&&p.y>=0&&p.alpha<=1));}
});
test('direction follows attacker position without creating simulation mutations',()=>{
 const a=contactFX723({...hit,fromX:-1}),b=contactFX723({...hit,fromX:1});
 assert.ok(a.particles[3].x>0&&b.particles[3].x<0);
 const frozen=Object.freeze({...hit});assert.doesNotThrow(()=>contactFX723(frozen));
});
test('no geometry for misses, blocks, clashes, evades, zero damage or reduced motion',()=>{
 for(const patch of [{actual:false},{blocked:true},{evade715:true},{clash715:true},{loss:0},{t:-1},{t:1},{x:NaN}])assert.deepEqual(contactFX723({...hit,...patch}),{particles:[],rings:[]});
 assert.deepEqual(contactFX723(hit,{reduced:true}),{particles:[],rings:[]});
});
test('low quality and small models have bounded budgets, stronger hits scale up',()=>{
 const a=contactFX723(hit,{low:true,height:.1,width:.1}),b=contactFX723({...hit,kind:'super'},{low:true,height:.1,width:.1});
 assert.equal(a.particles.length,4);assert.equal(b.rings.length,6);assert.ok(b.particles[0].size>a.particles[0].size);
 const bad=contactFX723({...hit,type:'constructor'},{height:NaN,width:Infinity});assert.ok(bad.particles.every(p=>Number.isFinite(p.y)));
});
test('expired or invalid projectiles cannot leave visible elemental geometry',()=>{
 const p={x:1,z:0,vx:3,vz:0,type:'fire',kind:'shot'},a={x:0,z:0},b={x:3,z:0};
 assert.ok(projectilePieces62({...p,life:.2},a,b,1,1).length>0);
 for(const life of [0,-1,NaN,Infinity]){assert.deepEqual(projectilePieces62({...p,life},a,b,1,1),[]);assert.deepEqual(shotList62({projectiles:[{...p,life}],enemyAttack:{projectile:{...p,life}}}),[]);}
});
