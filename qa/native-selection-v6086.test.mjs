import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nativeAttack6086,nativeReaction6086,nativeBlendKey6086} from '../pokemon-arena/battle/native-selection-v6086.mjs';
import {specs,poseFinal} from '../pokemon-arena/battle/final-models-v323.mjs';
const m=(attackName,kind='super',style=0,ap=.42)=>({attackName,kind,style,ap});
test('named attacks select appropriate existing physical or ranged clips',()=>{
 for(const [id,name,kind,index] of [[959,'Martelo Gigante','super',7],[658,'Shuriken de Água','shot',8],[128,'Investida','rush',6],[214,'Megahorn','super',7],[701,'Chute Aéreo','rush',6],[1006,'Corte Duplo','super',7],[296,'Combo de Socos','rush',6],[6,'Lança-Chamas','shot',9],[382,'Pulso de Água','shot',8],[25,'Trovão','super',9]]){
  assert.equal(nativeAttack6086(id,'attack',m(name,kind)).index,index,name);
 }
 for(const [id,s] of Object.entries(specs))for(const kind of ['rush','shot','super'])for(const ap of [0,.24,.42,.54,.87,1]){
  const q=nativeAttack6086(+id,'attack',m('Ataque',kind,0,ap),s.clips);
  assert.ok(s.clips[q.index]);assert.equal(q.phase,ap);assert.equal(q.loop,false);
 }
});
test('attack phase continuity and safe fallback',()=>{
 const args=m('Corte Duplo','rush',1);
 assert.equal(nativeBlendKey6086('wind','clip',args),nativeBlendKey6086('strike','clip',args));
 assert.notEqual(nativeBlendKey6086('wind','clip',args),nativeBlendKey6086('strike','clip2',args));
 assert.equal(nativeAttack6086(1,'idle',args),null);
 assert.equal(nativeAttack6086(1,'attack',{...args,ap:NaN}).phase,0);
 assert.equal(nativeAttack6086(1,'attack',{...args,ap:2}).phase,1);
});
test('knockout phase starts at zero and progresses into downed loop',()=>{
 assert.deepEqual(nativeReaction6086('ko',0,{},1.4),{index:12,loop:false,phase:0});
 assert.deepEqual(nativeReaction6086('ko',.7,{},1.4),{index:12,loop:false,phase:.5});
 assert.deepEqual(nativeReaction6086('ko',1.4,{},1.4),{index:13,loop:true,phase:null});
 assert.equal(nativeReaction6086('hit',0,{hpRatio:.9,kick:.4,hitProgress:.6}).index,11);
 assert.equal(nativeReaction6086('win',0).loop,false);
});
test('native adapter starts KO after a long idle, pauses and reaches downed clip',()=>{
 const clips=Array.from({length:16},(_,i)=>'clip'+i),bank=new Map(clips.map(n=>[n,{name:n,duration:1}]));
 const calls=[],actions=new Map(),mixer={clipAction(c){if(!actions.has(c))actions.set(c,{time:0,reset(){this.time=0;return this},setLoop(){},play(){},stop(){}});return actions.get(c)},update(dt){calls.push(dt)}};
 const r={id:959,s:{clips},bank,mixer,T:{LoopRepeat:1,LoopOnce:0},mode:'idle',age:40,name:null};
 poseFinal(r,'ko',.1,{});assert.equal(r.name,clips[12]);assert.equal(r.age,0);assert.equal(r.action.time,0);
 for(let i=0;i<5;i++)poseFinal(r,'ko',.1,{});
 assert.equal(r.name,clips[12]);const time=r.action.time;poseFinal(r,'ko',0,{});assert.equal(r.action.time,time);
 for(let i=0;i<7;i++)poseFinal(r,'ko',.1,{});
 assert.equal(r.name,clips[13]);assert.equal(r.loop,true);
 poseFinal(r,'attack',.1,m('Martelo Gigante'));assert.equal(r.name,clips[7]);assert.equal(r.action.time,.42);
});
