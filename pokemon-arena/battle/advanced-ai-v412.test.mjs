import assert from 'node:assert/strict';
import {memory41,choice41,outcome41,profile41,pick41} from './advanced-ai-v412.mjs';
const base={label:"Normal",wind:1.3,launch:.23,aim:.08,meleeChance:.45},sp={contact:1.3,idle:2,preferred:4.5},mind={melee:0,ranged:0,chargeTime:0};const p=profile41(base,mind,{}, {},sp);
assert.equal(profile41({label:"Treino"},mind,{}, {},sp).ai41,undefined);assert.ok(p.range>=sp.idle+.12);
for(let i=0;i<100;i++){const a=pick41(p,8,false,()=>i/100);assert.ok(a.kind!=="melee"&&a.wind>=.82&&a.power<=1.22)}
for(let i=0;i<12;i++)outcome41(mind,"power","miss");assert.ok(mind.ai41.styles.power.n<=8);choice41(mind,"power");choice41(mind,"power");assert.equal(mind.ai41.repeat,2);
const count=(charge,kind)=>Array.from({length:100},(_,i)=>pick41(p,4,charge,()=>i/100).kind).filter(x=>x===kind).length;assert.ok(count(true,"quick")>count(false,"quick"));assert.ok(count(false,"power")<20);console.log("106 advanced AI checks passed");
