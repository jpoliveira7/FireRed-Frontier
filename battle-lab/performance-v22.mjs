// Hysteresis prevents oscillation between quality tiers.
export function createPerformanceGovernor({low=false,auto=true,dpr=1}={}){
 const levels=low?[{ratio:1,fps:30,shadows:false}]:[{ratio:Math.min(dpr,1.5),fps:60,shadows:true},{ratio:Math.min(dpr,1.2),fps:60,shadows:true},{ratio:Math.min(dpr,1),fps:30,shadows:false}];
 let tier=0,avg=0,elapsed=0,slow=0,fast=0;
 function sample(dt){if(!Number.isFinite(dt)||dt<=0||dt>.15)return false;avg=avg?avg*.94+dt*.06:dt;elapsed+=dt;if(!auto||elapsed<1)return false;elapsed=0;const limit=levels[tier].fps===30?.043:.023;slow=avg>limit?slow+1:0;fast=avg<.018?fast+1:0;if(slow>=3&&tier<levels.length-1){tier++;slow=fast=0;return true;}if(fast>=12&&tier>0){tier--;slow=fast=0;return true;}return false;}
 return {sample,get quality(){return levels[tier]},get tier(){return tier},get fps(){return avg?Math.round(1/avg):0}};
}
