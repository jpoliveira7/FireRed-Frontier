import assert from 'node:assert/strict';
import {machampAction,machampFrame,machampComboPlan,MACHAMP_FLURRY_HITS} from './machamp-choreography-v300.mjs';
const names=['Soco Cruzado','Onda de Vácuo','Soco Supremo'];
assert.deepEqual(names.map(attackName=>machampAction('attack',{attackName})),['cross','vacuum','ultimate']);
const clock={age:.5,time:.4,phase:.37,move:.9};
const frames=names.map(attackName=>machampFrame('attack',clock,{attackName,ap:.54,style:0}));
assert.equal(new Set(frames.map(f=>JSON.stringify(f.arms))).size,3);
const modes=['idle','run','guard','charge','dodge','hit','intro','win','faint','attack','rush','wind','strike'];
let checks=0;
for(const mode of modes)for(const attackName of [...names,''])for(let style=0;style<4;style++)for(let i=0;i<=100;i++){
 const p=i/100,f=machampFrame(mode,{...clock,age:p,time:p,phase:p},{attackName,ap:p,style,dodgeProgress:p,hitProgress:p});
 assert.equal(f.arms.length,4);assert.equal(f.feet.length,2);
 assert.ok([f.lean,f.roll,f.twist,f.lift,...f.arms.flatMap(a=>[...a.upper,...a.fore,a.grip,a.wrist]),...f.feet.flatMap(a=>[a.x,a.y,a.z])].every(Number.isFinite));
 for(const a of f.arms){assert.ok(Math.hypot(...a.upper)>.01);assert.ok(Math.hypot(...a.fore)>.01);}
 checks++;
}
for(let slot=0;slot<4;slot++){
 const f=machampFrame('attack',clock,{ap:.54,style:slot}),a=f.arms[slot];
 assert.ok(a.upper[2]>.9&&a.fore[2]>.9);
 assert.ok(f.arms.filter(a=>a.upper[2]>.9).length===1);
}
assert.notDeepEqual(machampFrame('run',clock,{ap:.3}).feet,machampFrame('guard',clock,{ap:.3}).feet);
console.log(checks+' Machamp finite action frames, named move and independent arm checks PASS');

const at=(name,p,kind)=>machampFrame('attack',clock,{attackName:name,ap:p,kind});
assert.ok(at('Soco Cruzado',.54,'rush').arms[0].upper[2]>.95);
assert.ok(at('Onda de Vácuo',.42,'shot').arms.every(a=>a.grip<.2));
assert.ok(at('Soco Supremo',.42,'super').arms.every(a=>a.upper[2]>.95));
assert.notDeepEqual(machampFrame('charge',clock).arms,machampFrame('guard',clock).arms);
assert.notDeepEqual(machampFrame('intro',clock).arms,machampFrame('win',clock).arms);

const academy=['Golpe de Karaté','Punho Dreno','Combate Corpo a Corpo','Soco Dinâmico','Investida · Lutador','Investida técnica','Pulso · Lutador','Pulso inicial · Lutador'];
assert.deepEqual(academy.map(attackName=>machampAction('attack',{attackName})),['chop','uppercut','flurry','hook','shoulder','shoulder','vacuum','pulse-start']);
const signatures=academy.filter(n=>n!=='Investida técnica').map(attackName=>JSON.stringify([.24,.42,.54,.72].map(ap=>machampFrame('attack',clock,{attackName,ap}).arms)));
assert.equal(new Set(signatures).size,signatures.length);

const walk=(forward,side)=>machampFrame('run',{...clock,phase:.125},{forward,side});
assert.ok(walk(1,0).lean>0&&walk(-1,0).lean<0);
assert.ok(walk(1,0).feet[0].z*walk(-1,0).feet[0].z<0);
assert.notDeepEqual(walk(0,1).feet,walk(0,-1).feet);
const dodge=machampFrame('dodge',clock,{side:1,dodgeProgress:.5});
assert.equal(dodge.feet.filter(f=>f.plant).length,1);
assert.ok(dodge.feet.some(f=>f.y>0));
for(const damage of [4,7,21,45,80]){const plan=machampComboPlan('Combate Corpo a Corpo',damage);assert.equal(plan.reduce((n,x)=>n+x.damage,0),damage);assert.deepEqual(plan.map(x=>x.at),MACHAMP_FLURRY_HITS);assert.ok(plan.every(x=>x.damage>0));}
assert.equal(machampComboPlan('Soco Cruzado',21),null);
for(let i=0;i<4;i++){const f=machampFrame('rush',clock,{attackName:'Combate Corpo a Corpo',ap:MACHAMP_FLURRY_HITS[i],style:0});assert.ok(f.arms[i].upper[2]>.95);}
console.log('Directional locomotion, foot planting and four-contact damage plan PASS');
