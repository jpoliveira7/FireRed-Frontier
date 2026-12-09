import assert from 'node:assert/strict';
import {nativeClipSet,chooseNativeClip,createNativeClipDriver} from '../battle/native-clips-v219.mjs';
const names=['Idle','Walk','Run','Attack','Special','Charge','Dodge','Hurt','Faint','Victory','Spawn','Thunderbolt'];
const track=(bone,animated=true)=>({name:bone+'.quaternion',values:Float32Array.from([0,0,0,1,0,animated?.5:0,0,animated?Math.sqrt(.75):1])});
const clips=names.map(name=>({name,duration:1,tracks:[track('Head'),track('Tail'),{name:'Root.position',values:[0,0,0,2,0,0]}]}));
const map=nativeClipSet(clips);assert.ok(map);assert.equal(nativeClipSet(clips.slice(0,8)),null);assert.equal(nativeClipSet(clips.map(c=>({...c,tracks:[track('Head'),track('Tail',false)]}))),null);assert.equal(nativeClipSet(clips.map(c=>({...c,tracks:[track('Head'),track('Head')]}))),null);
for(const [mode,options,name] of [['idle',{},'Idle'],['move',{speed:1},'Walk'],['move',{speed:4},'Run'],['rush',{},'Attack'],['attack',{kind:'super'},'Special'],['attack',{attackName:'Thunderbolt'},'Thunderbolt'],['wind',{},'Charge'],['guard',{},'Charge'],['hit',{},'Hurt'],['dodge',{},'Dodge'],['faint',{},'Faint'],['win',{},'Victory'],['intro',{},'Spawn']])assert.equal(chooseNativeClip(mode,options,map).name,name);
const events=[];class Mixer{constructor(model){this.model=model}clipAction(clip){assert.ok(!clip.tracks.some(t=>t.name.endsWith('.position')));const a={};for(const k of ['reset','setEffectiveWeight','setEffectiveTimeScale','setLoop','play','crossFadeTo'])a[k]=(...args)=>{events.push([clip.name,k,...args]);return a};return a}update(dt){assert.ok(dt>=0&&dt<=.1);events.push(['update',dt])}stopAllAction(){events.push(['stop'])}uncacheRoot(){events.push(['uncache'])}}
class Clip{constructor(name,duration,tracks){Object.assign(this,{name,duration,tracks})}}
const model={},T={AnimationMixer:Mixer,AnimationClip:Clip,LoopOnce:1,LoopRepeat:2},driver=createNativeClipDriver(model,clips,T);assert.ok(driver);driver.step('idle',.016);driver.step('idle',.016);driver.step('move',.2,{speed:4});driver.step('attack',.016,{ap:.8,attackName:'Thunderbolt'});driver.step('attack',.016,{ap:.1,attackName:'Thunderbolt'});assert.equal(events.filter(x=>x[0]==='Idle'&&x[1]==='play').length,1);assert.equal(events.filter(x=>x[0]==='Thunderbolt'&&x[1]==='play').length,2);assert.ok(events.some(x=>x[1]==='crossFadeTo'));driver.dispose();assert.ok(events.some(x=>x[0]==='uncache'));console.log('Native clip driver checks passed');

// Floating species need an animated victory even when the imported clip barely moves.
const spin={...clips[0],name:'Spin'},weakVictory={...clips.find(c=>c.name==='Victory'),tracks:[track('Head'),track('Tail',false)]},floatClips=[...clips.filter(c=>c.name!=='Victory'),weakVictory,spin];
for(const id of [92,109,110]){const m=nativeClipSet(floatClips,id);assert.ok(m);assert.equal(chooseNativeClip('win',{},m).name,'Spin');assert.equal(nativeClipSet(floatClips.filter(c=>c.name!=='Spin'),id),null);assert.equal(chooseNativeClip('win',{},nativeClipSet([...clips,spin],id)).name,'Victory');}
assert.equal(nativeClipSet(floatClips,25),null);
const floater=createNativeClipDriver(model,floatClips,T,92);assert.ok(floater);floater.step('win',.02);assert.ok(events.some(e=>e[0]==='Spin'&&e[1]==='setLoop'&&e[2]===T.LoopOnce));floater.dispose();
console.log('Floating species victory checks passed');
