import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import '../pokemon-arena/battle/roster-v316.js';
import {specs,poseFinal} from '../pokemon-arena/battle/final-models-v323.mjs';

const roster=globalThis.ArenaRoster316.models;
const special=new Set([778,448,417,248,246,132,147,133,183,4,25,6,68,150]);
const renderer=readFileSync(new URL('../pokemon-arena/battle/renderer-v37.mjs',import.meta.url),'utf8');

test('65 approved models: exact variant and route coverage',()=>{
 assert.equal(roster.length,65);
 assert.equal(new Set(roster.map(m=>m.id)).size,65);
 assert.equal(Object.keys(specs).length,51);
 for(const m of roster){
  if(specs[m.id]){
   assert.equal(specs[m.id].shiny,m.shiny,'variant '+m.id);
   assert.equal(specs[m.id].kind,m.kind,'kind '+m.id);
   assert.equal(specs[m.id].clips.length,16,'clips '+m.id);
   assert.ok(specs[m.id].clips.every(c=>typeof c==='string'&&c.trim()),'empty clip '+m.id);
   assert.ok(specs[m.id].count>=16,'clip count '+m.id);
  }else{
   assert.ok(special.has(m.id),'missing route '+m.id);
   assert.ok(renderer.includes('id==='+m.id+(m.id===68?'':'&&')),'renderer route '+m.id);
  }
  assert.equal(globalThis.ArenaRoster316.permits(m.id,m.shiny),true);
  assert.equal(globalThis.ArenaRoster316.permits(m.id,!m.shiny),false);
 }
 assert.equal(roster.filter(m=>!specs[m.id]).length,special.size);
 for(const id of Object.keys(specs))assert.ok(roster.some(m=>m.id===Number(id)));
});

function rig(id){
 const s=specs[id],bank=new Map(s.clips.map(name=>[name,{name,duration:1}]));
 const actions=new Map(),rates=[];
 return {id,s,bank,age:0,rates,T:{LoopRepeat:'repeat',LoopOnce:'once',LoopPingPong:'pingpong'},
 mixer:{clipAction(clip){if(!actions.has(clip.name))actions.set(clip.name,{reset(){this.time=0;return this},setLoop(mode){this.loop=mode;return this},play(){return this},stop(){return this}});return actions.get(clip.name)},update(dt){assert.ok(Number.isFinite(dt)&&dt>=0);rates.push(dt)}}};
}

for(const id of Object.keys(specs).map(Number))test('native transitions: '+specs[id].name,()=>{
 for(const fps of [30,60,120]){
  const r=rig(id),dt=1/fps,c=r.s.clips;
  const check=(mode,i,m={})=>{const v=poseFinal(r,mode,dt,m);assert.equal(r.name,c[i],mode+' '+id);assert.ok(Object.values(v).every(Number.isFinite));return r.action};
  check('idle',0);check('idle',id===82?0:1,{alert:true});
  check('guard',id===82?0:1);check('charge',id===82?0:1);
  check('move',2,{speed:1});check('run',id===82?2:3,{speed:3});
  check('dodge',4);check('jump',5);
  assert.equal(check('rush',6,{kind:'basic',ap:.4}).time,.4);
  assert.equal(check('rush',7,{kind:'basic',style:1,ap:.4}).time,.4);
  assert.equal(check('attack',8,{kind:'shot',ap:.4}).time,.4);
  assert.equal(check('attack',9,{kind:'super',ap:.4}).time,.4);
  check('hit',10,{hpRatio:.8,hitProgress:.4});
  check('hit',11,{hpRatio:.1,hitProgress:.4});
  check('faint',12);for(let n=0;n<fps*2;n++)poseFinal(r,'faint',dt,{});
  assert.equal(r.name,c[13]);assert.equal(r.action.loop,'repeat');
  check('win',14);check('intro',15);check('idle',0);
  assert.ok(r.rates.length>0);
 }
});
