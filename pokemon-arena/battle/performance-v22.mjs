// Adaptive quality with cadence-based hysteresis and interruption filtering.
export function createPerformanceGovernor({low=false,auto=true,dpr=1}={}){
 const cap=r=>Math.max(.75,Math.min(dpr,r)),levels=low?[{ratio:cap(1),fps:30,shadows:false,shadowEvery:0}]:[
 {ratio:cap(1.5),fps:60,shadows:true,shadowEvery:1},
 {ratio:cap(1.5),fps:60,shadows:true,shadowEvery:2},
 {ratio:cap(1.2),fps:60,shadows:true,shadowEvery:2},
 {ratio:cap(1),fps:60,shadows:false,shadowEvery:0},
 {ratio:cap(.85),fps:60,shadows:false,shadowEvery:0},
 {ratio:cap(.85),fps:30,shadows:false,shadowEvery:0},
 {ratio:cap(.8),fps:30,shadows:false,shadowEvery:0}
 ];
 let tier=0,avg=0,elapsed=0,slow=0,fast=0,late=0,frames=0;
 function reset(){avg=elapsed=slow=fast=late=frames=0}
 function sample(dt){
  if(!Number.isFinite(dt)||dt<=0)return false;
  if(dt>.25){reset();return false}
  const budget=1/levels[tier].fps;
  if(dt>budget*1.4)late++;
  frames++;const measured=Math.min(.1,dt);
  avg=avg?avg*.92+measured*.08:measured;
  elapsed+=dt;
  if(elapsed<1)return false;
  const mean=elapsed/frames,lateRate=late/frames;
  const limit=levels[tier].fps===30?.044:.0215;
  const congested=late>=4&&lateRate>.12;
  slow=auto&&(mean>limit||avg>limit||congested)?slow+1:0;
  fast=auto&&mean<.0185&&avg<.0185&&lateRate<=.05?fast+1:0;
  elapsed=late=frames=0;
  if(slow>=2&&tier<levels.length-1){tier++;slow=fast=0;return true}
  if(fast>=14&&tier>0){tier--;slow=fast=0;return true}
  return false
 }
 return {sample,reset,get quality(){return levels[tier]},get tier(){return tier},get fps(){return avg?Math.round(1/avg):0}}
}
