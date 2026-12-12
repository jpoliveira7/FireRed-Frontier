import assert from 'node:assert/strict';
import {CLIP_NAMES,stadiumClip,inspectPikachu,attachStadiumPikachu,poseStadium} from './pikachu-stadium-v311.mjs';
assert.equal(CLIP_NAMES.length,13);
assert.equal(stadiumClip('intro',{},.5).name,'entrance');
assert.equal(stadiumClip('faint',{},1).name,'faint');
assert.equal(stadiumClip('guard').name,'idle');
assert.equal(stadiumClip('attack',{kind:'super',ap:1.5}).phase,1);
const names=new Set();
for(const kind of ['basic','bolt','shot','super'])for(let style=0;style<4;style++)names.add(stadiumClip('attack',{kind,style,ap:.54}).name);
assert.equal(names.size,9);
await assert.rejects(inspectPikachu(new ArrayBuffer(16)));
class Mixer{constructor(){this.a=[];}clipAction(c){const a={name:c.name,time:0,weight:0,play(){return this;},setEffectiveWeight(w){this.weight=w;return this;}};this.a.push(a);return a;}update(){assert.ok(Math.abs(this.a.reduce((n,a)=>n+a.weight,0)-1)<1e-8);}}
const state=attachStadiumPikachu({traverse:f=>{for(let i=0;i<37;i++)f({isBone:true});}},CLIP_NAMES.map(name=>({name,duration:2})),{AnimationMixer:Mixer});
poseStadium(state,'idle',.04,{reset:true});assert.equal(state.current,'idle');
poseStadium(state,'attack',.04,{kind:'super',ap:.42});assert.equal(state.current,'attack_8');assert.equal(state.lastTime,.84);assert.equal(state.actions.get('idle').weight,1);
for(let i=0;i<4;i++)poseStadium(state,'attack',.04,{kind:'super',ap:.54});
assert.equal(state.actions.get('attack_8').weight,1);
poseStadium(state,'faint',.04,{});assert.equal(state.current,'faint');
console.log('Pikachu Stadium clip mapping, transition weights and validation gates PASS');
