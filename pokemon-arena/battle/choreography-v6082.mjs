import {force429,latestContact} from './impact-v429.mjs?v=429000';
const clamp=x=>Math.min(1,Math.max(0,Number.isFinite(x)?x:0));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const pulse=(u,start,peak,end)=>ease((u-start)/(peak-start))*(1-ease((u-peak)/(end-peak)));
// Camera azimuth, elevation, flight angle, follow-through roll.
const styles={
 spiral:[.52,-.09,.77,.085],beam:[.18,.09,.49,.012],storm:[.28,.44,.55,.036],
 slashes:[.63,.02,.87,.115],comet:[.24,-.12,.42,.045],orbit:[.74,.22,.93,.068],vortex:[.57,.32,.68,.092]
};
export const shotProfile=a=>styles[a?.signature]||styles.beam;
export function accentPose(base,mode,m,s,skip){
 if(skip||!s)return base;
 let lean=0,roll=0;
 const side=m.actorSide?-1:1;
 if(mode==='hit'){
  const f=latestContact(s.fx||[],!m.actorSide,.34);
  if(!f)return base;
  const u=clamp(f.t/.34),weight=force429(f)*(f.blocked&&(!Number.isFinite(f.loss)||!(f.maxHP>0))?.68:1)*(f.kind==='super'?1.15:1);
  lean=weight*(-.105*pulse(u,0,.19,.68)+.031*pulse(u,.36,.71,1));
  roll=side*.055*weight*pulse(u,.04,.3,.95);
 }else if(['attack','strike','wind','rush'].includes(mode)&&m.kind){
  const u=clamp(m.ap),melee=m.kind==='rush'||m.kind==='basic',superMove=m.kind==='super';
  const a=m.actorSide?null:s.active,peak=melee?.54:.42;
  const prep=pulse(u,0,peak*.62,peak),follow=pulse(u,peak-.11,peak,peak+.32);
  if(melee&&a?.strikes?.length){
   for(const hit of a.strikes)lean+=.095*pulse(u,hit.at-.09,hit.at,hit.at+.12);
   lean=Math.min(.14,lean)-.038*prep;
  }else{
   lean=(melee?.115:superMove?.096:.062)*follow-(superMove?.082:.045)*prep;
   if(!melee)lean-=.047*pulse(u,peak,peak+.14,peak+.4);
  }
  roll=side*(superMove?shotProfile(a)[3]:melee?.059:.023)*(follow-prep);
 }else return base;
 return {...base,lean:(base.lean||0)+lean,roll:(base.roll||0)+roll};
}
