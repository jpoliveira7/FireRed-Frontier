import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Scene,Color,Texture} from 'three';
import {createBattleEffects} from '../pokemon-arena/battle/vfx-renderer-v36.mjs';
import {createElementStage} from '../pokemon-arena/battle/element-stage-v608.mjs';
import {effectBatch} from '../pokemon-arena/battle/batch-v6083.mjs';
import {sampleEffects} from '../pokemon-arena/battle/effects-v36.mjs';
import {createProjectile,stepProjectile} from '../pokemon-arena/battle/rules-v31.mjs';
import {disposeModel} from '../pokemon-arena/battle/stability-v261.mjs';
const catalog=JSON.parse(readFileSync(new URL('../pokemon-arena/battle/engine-v201.mjs',import.meta.url),'utf8').match(/const ultimate332=Object.freeze\((\{.*?\})\)/)[1]);
test('150 glows and 8 rings in two batches, no stale instances after shrinking',()=>{
 const scene=new Scene(),glow=effectBatch(scene,150,new Texture()),ring=effectBatch(scene,8);
 const all=Array.from({length:160},(_,i)=>({x:i,y:2,z:3,size:.5,r:1,color:0xff0080,alpha:.6}));
 for(const b of [glow,ring]){
  b.write(all);const g=b.mesh.geometry;assert.equal(g.instanceCount,b===glow?150:8);
  assert.equal(g.attributes.centerSize.getX(3),3);assert.equal(g.attributes.tintAlpha.getZ(3),Math.fround(new Color(0xff0080).b));
  b.write([all[1],{...all[2],x:NaN}]);assert.equal(g.instanceCount,1);assert.equal(g.attributes.centerSize.updateRanges[0].count,4);
  b.write([]);assert.equal(g.instanceCount,0);assert.equal(b.mesh.visible,false);
 }
 assert.equal(scene.children.length,2);
});
test('catalog replay combines projectile simulation, legacy effects and new stage with adaptive quality',()=>{
 const previous=globalThis.document;globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
 try{
  let frames=0,before=0,after=0,peak=0;
  for(const low of [false,true]){
   const scene=new Scene(),fx=createBattleEffects(scene,low),stage=createElementStage(scene);
   const glows=scene.getObjectByName('attack-glows'),rings=scene.getObjectByName('ground-rings'),count=scene.children.length;
   let released=0;glows.material.uniforms.glow.value.addEventListener('dispose',()=>released++);
   for(const [id,[name,type,signature]] of Object.entries(catalog)){
    const a={name,type,signature,kind:'super',species:+id,t:0,dur:2.8,dmg:45,launched:false,hit:false};
    const s={player:{x:0,z:3},enemy:{x:0,z:-3},active:a,playerType:type,playerHeight:.7,enemyHeight:.4,fx:[],projectiles:[],time:0};
    for(let i=0;i<90;i++){
     a.t=s.time=i/30;
     if(!a.launched&&a.t/a.dur>=.42){a.launched=true;s.projectiles=[createProjectile(a,s.player,s.enemy)]}
     if(s.projectiles.length&&stepProjectile(s.projectiles[0],s.enemy,1/30)==='hit'){
      a.hit=true;s.projectiles=[];s.fx=[{...a,actual:true,fromX:0,fromZ:3,x:0,z:-3,t:0,dur:1,loss:21,maxHP:168}];
     }
     if(s.fx.length)s.fx[0].t+=1/30;
     if(a.t>=a.dur){s.active=null;s.fx=[]}
     const adaptive=i>=40&&i<56,expected=sampleEffects(s,low||adaptive);
     fx.draw(s,adaptive);stage.draw(s,low||adaptive,id,1/30);
     assert.equal(scene.children.length,count);
     for(const [o,source] of [[glows,expected.sprites],[rings,expected.rings]]){
      const items=source.filter(v=>v.alpha>0&&(v.size??v.r)>0),g=o.geometry;assert.equal(g.instanceCount,items.length);assert.equal(o.visible,items.length>0);
      if(items.length){assert.equal(g.attributes.centerSize.getX(0),Math.fround(items[0].x));assert.ok(g.attributes.tintAlpha.array.every(Number.isFinite))}
      before+=items.length;after+=Number(o.visible);
     }
     peak=Math.max(peak,expected.sprites.length+expected.rings.length);frames++;
    }
   }
   disposeModel(scene);assert.equal(released,1);
  }
  console.log({frames,before,after,peak});assert.ok(before>after);
 }finally{globalThis.document=previous}
});
