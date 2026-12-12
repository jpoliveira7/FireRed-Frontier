import {test} from 'node:test';
import assert from 'node:assert/strict';
import {flightHeight} from './trajectory-v427.mjs';
import {sampleEffects} from './effects-v36.mjs';
import {effects407} from './moves-v407.mjs';
const player={x:0,z:2},enemy={x:0,z:-2};
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,x+' != '+y);
for(const low of [false,true])for(const rival of [false,true])for(const type of ['fire','electric','water','grass','ice','psychic','flying','dragon']){
 test(type+' low='+low+' rival='+rival,()=>{
  const [p,e,h,k]=rival?[enemy,player,3,.6]:[player,enemy,.6,3];
  for(const u of [.25,.5,.75,1]){
   const shot=Object.freeze({x:0,z:p.z+(e.z-p.z)*u,vx:0,vz:rival?10:-10,type,kind:'bolt'});
   const y=h*.58*(1-u)+k*.52*u;
   const state={player,enemy,playerHeight:.6,enemyHeight:3,enemyType:type,playerType:type};
   const out=sampleEffects({...state,...(rival?{enemyAttack:{phase:'strike',projectile:shot}}:{projectiles:[shot]})},low);
   near(out.lights[0].y,y);near(out.lines.at(-1).b[1],y);
   const lines=[];
   effects407({type,name:'Canhão',kind:'bolt',dur:1,t:u},p,e,[shot],low,()=>{},(a,b)=>lines.push([a,b]),()=>[1,1,1],h,1,k);
   near(lines[0][1][1],y);assert(lines.flat(2).every(Number.isFinite));
  }
 });
}
test('Zero separation and overshoot stay bounded',()=>{
 near(flightHeight(player,player,enemy,2,1)(0),1.16);
 const y=flightHeight(player,enemy,{x:0,z:-3},2,1);
 near(y(0),.52);near(y(10),1.16);
});
