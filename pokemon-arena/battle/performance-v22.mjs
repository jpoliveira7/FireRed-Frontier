// Mobile-first GPU budget and repeated visible-stall detection.
export function createPerformanceGovernor({low=false,auto=true,dpr=1}={}){
 const cap=r=>Math.max(.75,Math.min(dpr,r)),mobile=dpr>=2.5;
 const levels=low?[{ratio:cap(1),fps:30,shadows:false,shadowEvery:0}]:[
 {ratio:cap(mobile?1.25:1.5),fps:60,shadows:true,shadowEvery:mobile?2:1},
 {ratio:cap(mobile?1.1:1.4),fps:60,shadows:true,shadowEvery:3},
 {ratio:cap(mobile?1:1.15),fps:60,shadows:true,shadowEvery:4},
 {ratio:cap(1),fps:60,shadows:false,shadowEvery:0},
 {ratio:cap(.85),fps:60,shadows:false,shadowEvery:0},
 {ratio:cap(.85),fps:30,shadows:false,shadowEvery:0},
 {ratio:cap(.8),fps:30,shadows:false,shadowEvery:0}];
 let tier=0,avg=0,elapsed=0,slow=0,fast=0,late=0,frames=0,clock=0,spikes=[],work=0,workN=0,stallCount=0;
 function reset(){avg=elapsed=slow=fast=late=frames=clock=0;spikes=[];work=workN=stallCount=0}
 function downgrade(){if(!auto||tier>=levels.length-1)return false;tier++;slow=fast=elapsed=late=frames=0;avg=0;spikes=[];work=workN=0;return true}
 function sample(dt){
  if(!Number.isFinite(dt)||dt<=0)return false;
  if(dt>=2){reset();return false}
  clock+=dt;while(spikes.length&&clock-spikes[0]>6)spikes.shift();
  if(dt>.25){stallCount++;spikes.push(clock);fast=0;slow=0;if(spikes.length>=2&&downgrade())return true;return false}
  const budget=1/levels[tier].fps;
  if(dt>budget*1.4)late++;
  frames++;const measured=Math.min(.1,dt);
  avg=avg?avg*.92+measured*.08:measured;
  elapsed+=dt;if(elapsed<1)return false;
  const mean=elapsed/frames,lateRate=late/frames,limit=levels[tier].fps===30?.044:.0215;
  slow=auto&&(mean>limit||avg>limit||(late>=4&&lateRate>.12)||(workN>=8&&work>budget*.83))?slow+1:0;
  fast=auto&&!spikes.length&&mean<.0185&&avg<.0185&&lateRate<=.05&&(workN<8||work<.011)?fast+1:0;
  elapsed=late=frames=0;
  if(slow>=2&&downgrade())return true;
  if(fast>=14&&tier>0){tier--;slow=fast=0;avg=work=workN=0;return true}
  return false
 }
 function sampleWork(seconds){if(!Number.isFinite(seconds)||seconds<0)return;const t=Math.min(.25,seconds);work=workN?work*.9+t*.1:t;workN=Math.min(1000,workN+1)}
 function recoverVisibleStall(){stallCount++;fast=slow=0;let changed=false;for(let i=0;i<2;i++)if(downgrade())changed=true;return changed}
 return {sample,reset,sampleWork,recoverVisibleStall,get workMs(){return work*1000},get stallCount(){return stallCount},get quality(){return {...levels[tier],effectsLow:low||tier>=2}},get tier(){return tier},get fps(){return avg?Math.round(1/avg):0},get recentStalls(){return spikes.length}}
}
