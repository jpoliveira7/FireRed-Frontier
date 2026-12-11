import assert from 'node:assert/strict';
import {blocksSight395,reaction395,height395} from './view-v395.mjs';
import {createDirector,directCamera} from './camera-v36.mjs';
import {norm,sub,cross,dot} from './world-v14.mjs';
assert(blocksSight395([0,1,0],[0,1,-7],[0,1,.1],.6)); // camera inside scenery
assert(blocksSight395([0,1,0],[0,1,-7],[0,1,-3],.6));
assert(!blocksSight395([0,1,0],[0,1,-7],[3,1,-3],.6));
assert(!blocksSight395([0,1,0],[0,1,-7],[0,1,-10],.6));
assert.equal(reaction395(-1,'rush'),0);assert.equal(reaction395(.4,'rush'),0);assert(reaction395(.055,'super')>reaction395(.055,'rush'));assert(reaction395(.055,'rush')>reaction395(.2,'rush'));
let checks=0;
for(const d of [1.6,2,4,6,9,12])for(const [playerHeight,enemyHeight] of [[.65,.95],[1.65,.85],[2.2,.7],[1.4,2.4]]) {
 const dir=createDirector(),aspect=393/852;
 for(let i=0;i<100;i++){
  const player={x:0,z:5},enemy={x:Math.sin(i/30)*.7,z:5-d},f={player,enemy,playerHeight,enemyHeight,aspect,active:i>50?{kind:'rush',t:(i-50)/60,dur:1}:null};
  const {camera,target}=directCamera(dir,f,1/60),axis=norm(sub(target,camera)),right=norm(cross(axis,[0,1,0])),up=cross(right,axis);
  for(const [a,h] of [[player,playerHeight],[enemy,enemyHeight]])for(const y of [.015,height395(h)]){
   const v=sub([a.x,y,a.z],camera),z=dot(axis,v),k=z*Math.tan(Math.PI/6.3);
   assert(z>0&&Math.abs(dot(right,v))<k*aspect&&Math.abs(dot(up,v))<k);checks++
  }
 }
}
console.log(checks,'projection checks, occlusion and hit response passed');
