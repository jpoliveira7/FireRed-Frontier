import assert from 'node:assert/strict';
import {test} from 'node:test';
import {stableContact441} from './contact-budget-v394.mjs';
import {cameraIntent,directCamera,createDirector} from './camera-v36.mjs';
test('entry and idle reject small oscillating ground samples',()=>{
 for(const mode of ['idle','intro','guard']){
  const s={};stableContact441(s,.12,0,mode,true);
  for(let i=0;i<180;i++){const old=s.y;stableContact441(s,.12+(i%2?.02:-.02),1/60,mode);assert.ok(Math.abs(s.y-old)<.002);}
  assert.ok(Math.abs(s.y-.12)<.003);
 }
});
test('small rival receives additional shoulder clearance',()=>{
 const f={player:{x:0,z:2},enemy:{x:0,z:-2},playerHeight:1.6,enemyHeight:.4,playerWidth:1.1,enemyWidth:.4,aspect:.46};
 const normal=cameraIntent(f,[0,-1]),equal=cameraIntent({...f,enemyHeight:1.6,enemyWidth:1.1},[0,-1]);
 assert.ok(Math.abs(normal.camera[0])>Math.abs(equal.camera[0]));
 const d=createDirector();for(let i=0;i<120;i++){const r=directCamera(d,f,1/60);assert.ok(r.camera.every(Number.isFinite));}
});
