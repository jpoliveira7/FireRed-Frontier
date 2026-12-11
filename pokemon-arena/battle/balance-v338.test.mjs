import assert from 'node:assert/strict';
import {PROFILES338,stats338,ratio338,damage338,speed338} from './balance-v338.mjs';
const iv=Array(6).fill(16),f=id=>({...stats338(id,50,iv),level:50,hp:100,max:100,types:['normal'],power:1,balance338:true});
assert.equal(Object.keys(PROFILES338).length,63);
for(const id of Object.keys(PROFILES338)){const p=PROFILES338[id],s=stats338(id,50,iv);assert.equal(s.hp,Math.round(p[0]*1.25*(1+.026*49)));assert.equal(s.spa,p[4]*(1+.026*49));assert.equal(s.spd,p[5]*(1+.017*49));assert.equal(damage338(30,f(id),f(id),'normal',true,0),0);assert.ok(speed338(f(id))>=.85&&speed338(f(id))<=1.15);}
assert.ok(ratio338(f(68),f(25),false)>ratio338(f(68),f(25),true));assert.ok(ratio338(f(150),f(25),true)>ratio338(f(150),f(25),false));assert.ok(speed338(f(887))>speed338(f(80)));console.log('Competitive balance checks passed');
