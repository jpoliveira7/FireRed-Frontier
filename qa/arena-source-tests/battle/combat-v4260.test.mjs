import {test} from 'node:test';
import assert from 'node:assert/strict';
import {effects407,motion407} from './moves-v407.mjs';
import {cameraIntent} from './camera-v36.mjs';
import {pick41} from './advanced-ai-v412.mjs';
import {sampleEffects} from './effects-v36.mjs';
const player={x:0,z:2},enemy={x:0,z:-2};
for(const low of [false,true])for(const side of [1,-1])test('Distinct trajectories '+side+' low='+low,()=>{
 const shots=[Object.freeze({x:0,z:0,vx:0,vz:-10*side})],paths=new Set();
 for(const name of ['Canhão','Corte','Pulso','Bola','Chama']){
  const a=Object.freeze({name,kind:'shot',type:'fire',dur:1,t:.5}),lines=[];
  effects407(a,side===1?player:enemy,side===1?enemy:player,shots,low,()=>{},(p,q,c,r)=>lines.push([...p,...q,r]),()=>[1,0,0]);
  assert(lines.length>0&&lines.length<=(low?20:35));assert(lines.flat().every(Number.isFinite));paths.add(JSON.stringify(lines));
 }
 assert.equal(paths.size,5);
});
test('Combo pose alternates and respects reduced motion',()=>{
 const pose=(chainStep,reduce=false)=>motion407({kind:'basic',chainStep},.5,'attack',reduce);
 assert(pose(1).roll<0&&pose(2).roll>0);assert.deepEqual(pose(3,true),pose(0,true));
});
test('Camera tracks incoming shots only with motion enabled',()=>{
 const frame={player,enemy,aspect:393/852},cam=f=>cameraIntent({...frame,...f},[0,-1]).camera;
 const enemyAttack={phase:'strike',projectile:{x:0,z:0}};
 assert.notDeepEqual(cam({enemyAttack}),cam({}));assert.deepEqual(cam({enemyAttack,reduceMotion:true}),cam({}));
});
test('No fourth repetition in challenge mode, melee out of reach',()=>{
 for(const last of ['quick','ranged','power'])for(let i=0;i<100;i++){
 const p={label:'Desafio',wind:1,launch:.23,aim:1,ai41:{styles:{},last,repeat:3}};
 const {kind}=pick41(p,6,true,()=>i/100);assert(![last,'melee'].includes(kind));
 }
});
test('Combo contact effects require confirmed damage event',()=>{
 const hit=actual=>sampleEffects({player,enemy,fx:[{actual,t:.1,dur:.72,kind:'basic',type:'fire',chainStep:3,x:0,z:-2}]}).lines;
 assert(hit(true).length>hit(false).length);assert.deepEqual(hit(false),sampleEffects({player,enemy}).lines);
});
