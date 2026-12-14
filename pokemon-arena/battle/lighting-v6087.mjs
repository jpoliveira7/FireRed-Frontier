import * as T from 'three';
const profiles=[["forest",15200987,14150127,[-6,11,5],1.02,1.05,1.05,0.036],["cave",12831464,14080511,[-4,8,-3],0.93,1.1,1.12,0.029],["volcano",16765355,16767422,[5,9,-4],1.04,0.98,1.12,0.04],["lake",14218234,14153983,[-7,12,4],1.02,1.02,1.08,0.034],["beach",15398911,16772557,[-8,13,6],1.02,1.04,1.03,0.04],["ruins",15328721,16772562,[6,10,5],1.04,1.03,1.04,0.034],["city",12244735,12838655,[-5,9,5],0.96,1.05,1.16,0.031],["snow",14807551,15333375,[-7,12,4],0.98,1.07,1.1,0.038],["swamp",13164489,12970456,[5,9,-5],0.95,1.08,1.05,0.034],["dojo",16770758,16770500,[-5,9,4],1,1.04,1,0.03],["lab",13756657,15071999,[4,10,5],0.98,1.07,1.07,0.028],["desert",16770493,16771535,[-8,12,4],1.03,1,1.05,0.041],["castle",14141938,14800895,[5,8,-4],0.93,1.1,1.1,0.029],["sky",14544895,15857407,[-7,13,5],1.02,1.04,1.08,0.036],["power",14410204,16771273,[5,9,4],0.97,1.07,1.08,0.03],["garden",15201753,16770525,[-6,11,4],1.03,1.03,1.07,0.033],["crystal",12380671,13170431,[4,8,-5],0.94,1.09,1.17,0.029],["eclipse",15059675,16767166,[-7,10,-4],0.97,1.05,1.14,0.033],["astral",12965375,14801151,[5,10,-5],0.94,1.08,1.16,0.031]];
const types={normal:0xffe5bc,fire:0xff762e,water:0x42aaff,electric:0xffdf53,grass:0x80e568,ice:0x8ddfff,fighting:0xff9a62,poison:0xc783fc,ground:0xc49b64,rock:0xe1b981,flying:0xb8e6ff,psychic:0xf18dcc,bug:0xb9e766,ghost:0xae87ff,dragon:0xa6a6ff,dark:0x9186d3,steel:0xb9e0f3,fairy:0xffb5df};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:0));
const finitePos=q=>q&&Number.isFinite(q.x)&&Number.isFinite(q.z);
const color=t=>types[t]??types.normal;
export function lightingProfile6087(index){
 const id=Number.isInteger(index)&&index>=0&&index<profiles.length?index:0;
 const [kind,skyFill,portrait,sun,key,fill,rim,bias]=profiles[id];return {id,kind,skyFill,portrait,sun:[...sun],key,fill,rim,bias};
}
// One localized impact and one charge source at most. No global screen flash.
export function lightTargets6087(effects={},options={}){
 const out=[null,null];if(!effects||options.quiet||options.cut||effects.reduceMotion)return out;
 const hits=Array.isArray(effects.fx)?effects.fx:[];
 let best=null,score=0;
 for(const f of hits){
  if(!f?.actual||!finitePos(f)||!(f.t>=0&&f.t<.46))continue;
  const damage=Number.isFinite(f.loss)&&f.maxHP>0?clamp(f.loss/f.maxHP):.08;
  const t=f.t/.46,fade=(1-t)**2,attack=f.kind==='super'?1.5:1,blocked=f.blocked?.30:1;
  const power=(.50+damage*.55)*attack*blocked*fade;
  if(power>score){score=power;best={x:f.x,y:.75,z:f.z,color:color(f.type),power:Math.min(1.40,power),range:3.4+damage*1.6};}
 }
 out[0]=best;
 const a=effects.active,enemy=effects.enemyAttack;
 if(a&&!a.hit&&a.kind==='super'&&Number.isFinite(a.t)&&a.dur>0&&finitePos(effects.player)){
  const u=clamp(a.t/a.dur),k=Math.sin(Math.PI*u)**2;
  out[1]={x:effects.player.x,y:clamp((effects.playerHeight||1.4)*.50,.35,2.4),z:effects.player.z,color:color(a.type),power:.66*k,range:4};
 }else if(enemy?.phase==='wind'&&finitePos(effects.enemy)){
  const u=clamp(enemy.t/(enemy.wind||.5));
  out[1]={x:effects.enemy.x,y:clamp((effects.enemyHeight||1.4)*.5,.35,2.4),z:effects.enemy.z,color:color(enemy.moveType||effects.enemyType),power:.38*u*u,range:3.4};
 }else if(effects.charge&&finitePos(effects.player)){
  out[1]={x:effects.player.x,y:.65,z:effects.player.z,color:color(effects.playerType),power:.32,range:3.2};
 }
 return out;
}
export function createLighting6087(scene,renderer,lights,index,low=false){
 const p=lightingProfile6087(index),{sun,ambient,rim,portrait}=lights;
 ambient.color.setHex(p.skyFill);portrait.color.setHex(p.portrait);sun.position.set(...p.sun);
 sun.shadow.normalBias=p.bias;sun.shadow.bias=-.0002;sun.shadow.radius=2;
 // Keep the existing combat-wide orthographic shadow coverage.
 sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;
 const pool=Array.from({length:low?1:2},()=>{const l=new T.PointLight(0xffffff,0,4,2);l.castShadow=false;scene.add(l);return {light:l,power:0,targetColor:new T.Color(),initialized:false};});
 let duel=null,disposed=false;
 function step({dt=0,effects,quiet=false,cut=false,adaptive=false,duelId=0}={}){
  if(disposed)return;const reset=duel!==duelId;duel=duelId;
  const delta=clamp(dt,0,.1),targets=lightTargets6087(effects,{quiet,cut});
  for(let i=0;i<pool.length;i++){
   const s=pool[i],l=s.light,t=targets[i],disabled=quiet||cut||effects?.reduceMotion||adaptive&&i>0;
   if(reset||disabled){s.power=0;s.initialized=false;l.intensity=0;}
   if(disabled||!delta&&!reset)continue;
   if(t){
    s.targetColor.setHex(t.color);const k=reset||!s.initialized?1:1-Math.exp(-delta*24);
    l.color.lerp(s.targetColor,k);l.position.lerp(new T.Vector3(t.x,t.y,t.z),k);l.distance=t.range;s.initialized=true;
   }
   const goal=t?t.power*(adaptive||low?.55:1):0,k=1-Math.exp(-delta*(goal>s.power?20:12));
   s.power+=(goal-s.power)*k;if(s.power<.001&&!goal){s.power=0;s.initialized=false;}
   l.intensity=s.power;
  }
 }
 function grade(){return {key:p.key,fill:p.fill,rim:p.rim};}
 function dispose(){if(disposed)return;disposed=true;for(const {light} of pool){scene.remove(light);light.dispose?.();}}
 return {step,grade,dispose,profile:p,pool:pool.map(s=>s.light)};
}
