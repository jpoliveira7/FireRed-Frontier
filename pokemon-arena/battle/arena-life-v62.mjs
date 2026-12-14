// Render-only environmental motion; no combat state or random simulation changes.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
const profiles=Object.freeze({
 forest:[.11,1.3,.035,.15],cave:[0,.5,.018,.08],volcano:[0,.8,.046,.16],lake:[.095,.95,.032,.12],
 beach:[.15,1.6,.035,.13],ruins:[0,.7,.027,.10],city:[0,1.2,.025,.10],snow:[0,1.3,.028,.12],
 swamp:[.075,.65,.025,.11],dojo:[0,.5,.015,.06],lab:[0,.7,.023,.09],desert:[0,1.65,.034,.14],
 castle:[0,.55,.022,.09],sky:[0,1.45,.038,.15],power:[0,1.1,.035,.13],garden:[.12,1.1,.032,.12],
 crystal:[0,.6,.035,.14],eclipse:[0,.65,.04,.16],astral:[0,.75,.035,.15]
});
export function arenaLife62(kind,time=0,x=0,z=0,impact=null){
 const [wind,speed,light,glow]=profiles[kind]||profiles.forest,t=Number.isFinite(time)?time:0;
 const phase=x*.21+z*.13,gust=.65+.35*Math.sin(t*.41+phase);
 let reaction=0;
 if(impact?.actual&&!impact.blocked&&Number.isFinite(impact.x+impact.z)&&impact.t>=0&&impact.t<.8){
  const d=Math.hypot(x-impact.x,z-impact.z);reaction=clamp(1-d/10,0,1)*(1-impact.t/.8)**2*(impact.kind==='super'?1:.45);
 }
 return {sway:wind*(Math.sin(t*speed+phase)*gust+.18*Math.sin(t*speed*2.2+phase))+.055*reaction,
  lift:light*Math.sin(t*.32+phase),key:1+light*Math.sin(t*.23),fill:1+light*.55*Math.sin(t*.23+.8),
  glow:.42+glow*(.5+.5*Math.sin(t*.85+phase))+.12*reaction};
}
export function arenaLifeStep62(state,dt,{quiet=false,cut=false,adaptive=false,customPhoto=false}={}){
 const disabled=quiet||cut||customPhoto,delta=clamp(dt,0,.08);
 if(disabled)return {time:state.time||0,clock:0,refresh:false,disabled:true};
 const time=(state.time||0)+delta,clock=(state.clock||0)+delta;
 const refresh=!state.initialized||clock>=(adaptive?1/15:1/30);
 return {time,clock:refresh?0:clock,refresh,disabled:false,initialized:true};
}
