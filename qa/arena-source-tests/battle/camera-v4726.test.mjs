import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createDirector,directCamera,cameraIntent} from './camera-v36.mjs';
import {norm,sub,cross,dot} from './world-v14.mjs';
test('All model sizes fit classic camera on portrait and landscape screens',()=>{
 for(const aspect of [.42,.5,.75,1,1.8])for(const [ph,pw,eh,ew] of [[.4,.4,.6,.7],[1.2,4.5,.4,.5],[.4,.5,1.2,4.5],[3.5,4,2,2],[.6,7,3,3]])for(const d of [1,3,7]){
  const frame={player:{x:0,z:d/2},enemy:{x:0,z:-d/2},playerHeight:ph,enemyHeight:eh,playerWidth:pw,enemyWidth:ew,aspect};
  const dir=createDirector(),res=directCamera(dir,frame,1/60),intent=cameraIntent(frame,dir.axis),back=norm(sub(res.camera,res.target)),right=norm(cross([0,1,0],back)),up=cross(back,right),tv=Math.tan(Math.PI/6.3);
  for(const f of intent.subjects)for(const x of [-f.width*.5,f.width*.5])for(const z of [-f.width*.5,f.width*.5])for(const y of [0,f.height]){
   const rel=sub([f.x+x,y,f.z+z],res.camera),dep=-dot(rel,back);
   assert(dep>0);assert(Math.abs(dot(rel,right))/dep<=tv*aspect*.88+1e-8);assert(Math.abs(dot(rel,up))/dep<=tv*.58+1e-8);
  }
  assert(Math.hypot(...sub(directCamera(dir,frame,1/60).camera,res.camera))<1e-7);
 }
});
test('Embedded game delegates to the same current camera as standalone',()=>{
 const game=readFileSync(new URL('../game.html',import.meta.url),'utf8');
 const packed=game.match(/const packed=Uint8Array\.from\(atob\('([^']+)'/)[1];
 const original=gunzipSync(Buffer.from(packed,'base64')).toString('utf8');
 const bridge=game.slice(game.indexOf('   // Keep the embedded battle'),game.indexOf('   movieFrame.srcdoc=source.replace'));
 const patched=new Function('source',bridge+';return source;')(original);
 assert(patched.includes('import{directCamera as arenaCamera4726}from"./camera-v36.mjs?v=472006"'));
 assert(patched.includes('let k=arenaCamera4726(a,'));
 assert(patched.includes('playerHeight:Q.fighterHeight(m().id,0,!!m().shiny)'));
 assert(patched.includes('enemyHeight:Q.fighterHeight(y().id,1,!!y().shiny)'));
 assert(patched.includes('sequence:je,reduceMotion:'));
 assert(readFileSync(new URL('./engine-v201.mjs',import.meta.url),'utf8').includes('./camera-v36.mjs?v=472006'));
});
