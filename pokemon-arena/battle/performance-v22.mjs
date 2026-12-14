// Adaptive quality with hysteresis. Manual HD and manual lightweight retain their settings.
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
 function sample(dt){if(!Number.isFinite(dt)||dt<=0||dt>1)return false;const budget=1/levels[tier].fps;
 if(dt>budget*1.65)late++;
 frames++;dt=Math.min(.10,dt);avg=avg?avg*.92+dt*.08:dt;elapsed+=dt;if(!auto||elapsed<1)return false;elapsed=0;
 const limit=levels[tier].fps===30?.049:.025;const congested=late>=4&&late/frames>.12;
 slow=avg>limit||congested?slow+1:0;fast=avg<.018&&late<=1?fast+1:0;
 late=frames=0;
 if(slow>=2&&tier<levels.length-1){tier++;slow=fast=0;return true}
 if(fast>=14&&tier>0){tier--;slow=fast=0;return true}return false;
 }
 return {sample,reset(){avg=elapsed=slow=fast=frames=late=0},get quality(){return levels[tier]},get tier(){return tier},get fps(){return avg?Math.round(1/avg):0}};
}
