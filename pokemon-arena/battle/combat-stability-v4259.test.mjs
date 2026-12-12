import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cinematicStrike4258} from './cinematic-strikes-v4258.mjs';
import {sampleEffects} from './effects-v36.mjs';
import {spacing405} from './size-v405.mjs';
import {presentation,sequence} from './presentation-v29.mjs';
import {createDirector,directCamera} from './camera-v36.mjs';
import {norm,sub,cross,dot} from './world-v14.mjs';
const player={x:0,z:2.2},enemy={x:0,z:-2.2};
const types=['electric','fire','water','grass','ice','psychic','flying','dragon'];
for(const type of types)for(const low of [false,true])test(type+' both directions '+(low?'low':'HD'),()=>{
 for(const [origin,target] of [[player,enemy],[enemy,player]]){
 const shot={x:0,z:origin.z*.5,vx:0,vz:Math.sign(target.z-origin.z)*12,kind:'bolt',type};
 const a={kind:'bolt',type,t:.5,dur:1},out=[];
 const emit=(p,s,c,alpha)=>out.push([...p,...s,...c,alpha]),line=(a,b,c,r)=>out.push([...a,...b,...c,r]);
 assert.equal(cinematicStrike4258(a,origin,target,[],low,emit,line,.4,.4),false);
 assert.equal(cinematicStrike4258(a,origin,target,[shot],low,emit,line,.4,.4),true);
 assert(out.length>0&&out.flat().every(Number.isFinite));
 assert.equal(cinematicStrike4258({...a,hit:true},origin,target,[shot],low,emit,line,.4,.4),false);
 const args={player,enemy,playerHeight:.4,enemyHeight:.4,playerType:type,enemyType:type};
 const fx=origin===player?sampleEffects({...args,active:a,projectiles:[shot]},low):sampleEffects({...args,enemyAttack:{phase:'strike',projectile:shot}},low);
 assert(fx.lines.length>0);assert(fx.lines.flatMap(l=>[...l.a,...l.b,l.alpha]).every(Number.isFinite));
 }
});
test('idle spacing, unchanged contact and neutral intro poses',()=>{
 const s=spacing405({width:.4,height:.4},{width:.4,height:.4});
 assert(s.idle>=2.65);assert(Math.abs(s.contact-.372)<1e-8);
 let q=sequence('start');assert.equal(presentation(q,player,enemy).modeE,'idle');
 q.t=q.duration*.5;assert.equal(presentation(q,player,enemy).modeP,'idle');
 q.t=q.duration*.9;const p=presentation(q,player,enemy);assert.equal(p.modeE,'idle');assert.equal(p.modeP,'idle');
});
test('mobile wide intro exit preserves composition',()=>{
 const dir=createDirector(),aspect=393/852,q=sequence('start');q.t=q.duration*.9;
 const frame={player,enemy,playerHeight:.4,enemyHeight:1.7,playerWidth:.4,enemyWidth:1.4,aspect};
 const first=directCamera(dir,{...frame,sequence:q,sceneShot:presentation(q,player,enemy)},1/60);
 const next=directCamera(dir,frame,1/60);assert.equal(next.cut,false);assert(Math.hypot(...sub(next.camera,first.camera))<.5);
 const axis=norm(sub(next.target,next.camera)),right=norm(cross(axis,[0,1,0])),up=cross(right,axis);
 for(const [f,h] of [[player,.4],[enemy,1.7]])for(const y of [.015,h]){const rel=sub([f.x,y,f.z],next.camera),depth=dot(axis,rel),v=depth*Math.tan(Math.PI/6.3);assert(depth>0&&Math.abs(dot(right,rel))<v*aspect&&Math.abs(dot(up,rel))<v);}
});
