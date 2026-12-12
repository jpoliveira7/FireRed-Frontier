import {test} from 'node:test';
import assert from 'node:assert/strict';
import {force429,latestContact,recoil429,contactFan} from './impact-v429.mjs';
import {advanceOpponent} from './opponent-v36.mjs';
import {cameraIntent} from './camera-v36.mjs';
import {motion407} from './moves-v407.mjs';
import {sampleEffects} from './effects-v36.mjs';
const player={x:0,z:2},enemy={x:0,z:-2};
const f=Object.freeze({actual:true,loss:12,maxHP:100,t:.055,dur:.72,kind:'basic',melee:true,fromX:0,fromZ:2,x:0,z:-2,type:'normal'});
test('Strength follows fraction lost and is bounded',()=>{
 assert.equal(force429(f),force429({...f,loss:24,maxHP:200}));
 assert(force429({...f,blocked:true})<force429(f));
 assert(recoil429({...f,loss:1})<recoil429({...f,loss:25}));
 assert(recoil429({...f,loss:100,kind:'super',melee:false})<=.76);
 assert.equal(recoil429({...f,actual:false}),0);
 assert.equal(recoil429({...f,t:.5}),0);
 assert(recoil429(f,true)<recoil429(f,false));
});
test('Newest confirmed hit per side and no camera motion when reduced',()=>{
 const incoming={...f,kind:'enemy'},next={...f,loss:20,t:.08},fx=[f,incoming,next,{actual:false,t:0}];
 assert.equal(latestContact(fx,true),incoming);assert.equal(latestContact(fx,false),next);
 const view=(fx,reduceMotion)=>cameraIntent({fx,player,enemy,aspect:393/852,reduceMotion},[0,-1]);
 assert.equal(view(fx,false).hit,next);assert.deepEqual(view(fx,true),view([],true));
 assert.notDeepEqual(view([f],false).camera,view([{...f,loss:25}],false).camera);
});
for(const low of [false,true])for(const side of [1,-1])test('Contact direction '+side+' low='+low,()=>{
 const hit={...f,z:-2*side,fromZ:2*side},lines=[];
 contactFan(hit,.5,[1,2,3],low,(a,b)=>lines.push([a,b]));
 assert.equal(lines.length,low?4:8);
 assert(lines.every(([a,b])=>(a[2]-b[2])*side>0));
 const count=x=>sampleEffects({player,enemy,fx:[x]},low).lines.length;
 assert.equal(count(hit)-count({...hit,melee:false}),lines.length);
 for(const patch of [{blocked:true},{actual:false},{t:.2},{melee:false}])contactFan({...hit,...patch},.5,[],low,assert.fail);
});
for(const [guard,dodge,damage,hp,loss] of [[0,0,20,90,20],[0,0,30,8,8],[.2,0,20,90,0],[0,.2,20,90,0],[0,0,0,90,0]]){
 test('Rival contact '+[guard,dodge,damage,hp],()=>{
  const fx=[],noop=()=>{};
  const r=advanceOpponent({player:{x:0,z:.55},enemy:{x:0,z:-.55},enemyAttack:{kind:'melee',phase:'strike',launch:.1,t:.2},elapsed:1,eHP:100,pHP:hp,playerMaxHP:120,guard,dodge,superCharge:0,hitStop:0,fx,enemyStun:0,playerStun:0,enemyDamage:damage,profile:{label:'Normal',damage:1}},1/60,{notice:noop,cue:noop,damage:noop,beep:noop});
  assert.equal(r.pHP,hp-loss);assert.equal(fx[0].loss,loss);assert.equal(fx[0].maxHP,120);assert.equal(fx[0].actual,loss>0);
  assert.equal(r.hitStop,loss?.065:0);
 });
}
for(const kind of ['basic','rush'])for(const chainStep of [1,2,3])test(kind+' combo '+chainStep,()=>{
 const pose=(u,reduce=false)=>motion407({kind,chainStep},u,'attack',reduce);
 for(const u of [0,1])for(const v of Object.values(pose(u)))assert(Math.abs(v)<1e-8);
 let prev=pose(0);
 for(let i=1;i<=60;i++){
  const p=pose(i/60);
  for(const key in p)assert(Math.abs(p[key]-prev[key])<.08);
  assert.deepEqual(pose(i/60,true),{lean:0,roll:0,lift:0});prev=p;
 }
});
