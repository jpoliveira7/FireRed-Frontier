import test from 'node:test';
import assert from 'node:assert/strict';
import {createPresentation607,sample607,read607,hitActive607,recoil607,facing607,root607,ground607,locomotion607,support608} from '../pokemon-arena/battle/animation-engine-v607.mjs';
test('fixed interpolation preserves spacing and never mutates physics',()=>{
 const s=createPresentation607(),p={x:0,z:2},e={x:0,z:-2};
 sample607(s,'a',p,e);p.x=e.x=1;sample607(s,'a',p,e,null,0,true);
 const f=read607(s,.5);assert.deepEqual(f.p,[.5,2]);assert.deepEqual(f.e,[.5,-2]);assert.equal(p.x,1);
 sample607(s,'b',{x:5,z:1},e);assert.deepEqual(read607(s,.5).p,[5,1]);
});
test('action progress interpolates without crossing attack boundaries',()=>{
 const s=createPresentation607(),p={x:0,z:0},a={},b={};
 sample607(s,'a',p,p,a,.2);sample607(s,'a',p,p,a,.4,true);assert.ok(Math.abs(read607(s,.5).progress-.3)<1e-8);
 sample607(s,'a',p,p,b,.05,true);assert.equal(read607(s,.5).progress,.05);
});
test('idle root rejects oversized movement; scene faint preserved',()=>{
 for(const fps of [30,60,120]){const s={};for(let i=0;i<fps*3;i++){const f=root607(s,{lean:i%2?1:-1,roll:2,lift:1},'idle',1/fps,{height:.4});assert.ok(Math.abs(f.lean)<=.065001&&f.roll<=.065001&&f.lift<=.004801);}
 const f=root607({}, {lean:1.4,roll:1.1,lift:.3},'faint',1/fps,{height:1,scene:true,reset:true});assert.equal(f.lean,1.4);}
});
test('recoil is bounded and settles; VFX cannot keep hit mode active',()=>{
 for(const fps of [30,60,120]){const s={};let last=0;for(let i=0;i<fps*3;i++){const x=recoil607(s,i<fps?i%2?.9:.1:0,1/fps);assert.ok(x>=0&&x<=.48&&Math.abs(x-last)<=6/fps+1e-8);last=x;}assert.ok(last<.001)}
 assert.equal(hitActive607({actual:true,t:.5}),false);assert.equal(hitActive607({actual:true,t:.1}),true);
});
test('ground rejects isolated bad minima and freezes on pause',()=>{
 const s={};assert.equal(ground607(s,.1,1/60,'idle',true),.1);
 for(let i=0;i<90;i++)assert.ok(Math.abs(ground607(s,i%3===0?.8:.1,1/60,'idle')-.1)<.01);
 const before=s.y;assert.equal(ground607(s,.8,0,'run'),before);
});
test('shortest angular path and locomotion debounce',()=>{
 const a=facing607(Math.PI-.01,-Math.PI+.01,1/60);assert.ok(a>3.1&&a<3.2);
 const s={};assert.equal(locomotion607(s,'run',1,1/60,true),'run');assert.equal(locomotion607(s,'idle',0,1/60),'run');for(let i=0;i<6;i++)locomotion607(s,'idle',0,1/60);assert.equal(s.mode,'idle');
});

test('stable ground anchor rejects mesh jitter at 30, 60 and 120 fps',()=>{
 for(const fps of [30,60,120]){
  const s={};let previous=.018;
  for(let i=0;i<fps*3;i++)assert.equal(support608(s,i%2?.9:-.9,1/fps,'idle',i===0,.4),.018);
  for(let i=0;i<fps*2;i++){
   const y=support608(s,.4,1/fps,'run',false,.4);
   assert.ok(y<=.066001&&Math.abs(y-previous)<=.4*.38/fps+1e-8);
   previous=y;
  }
  assert.equal(support608(s,.9,0,'idle',false,.4),previous);
  for(let i=0;i<fps*2;i++)support608(s,NaN,1/fps,'guard',false,.4);
  assert.ok(Math.abs(s.y-.018)<.0002);
 }
});

test('opening keeps authored lift independent of mesh contact at 30, 60 and 120 fps',()=>{
 for(const fps of [30,60,120]){
  const s={};for(let i=0;i<fps*3;i++){
   const lift=.12*Math.sin(Math.PI*i/(fps*3));
   const y=support608(s,.018,1/fps,'idle',i===0,.4)+lift;
   assert.ok(Math.abs(y-(.018+lift))<1e-10);
  }
  assert.equal(support608(s,.018,1/fps,'idle',false,.4),.018);
 }
});
