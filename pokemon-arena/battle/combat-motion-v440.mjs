// Additive presentation only: no scaling, hitbox or action timing changes.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:0));
const unit=v=>clamp(v,0,1);
const wave=p=>Math.sin(Math.PI*unit(p));
export function motion440(state,mode,dt,m={},reduced=false){
 const step=clamp(dt,0,.1);
 if(m.reset||!state.mode){state.time=0;state.age=0;state.lean=0;state.roll=0;state.lift=0;state.mode=mode}
 if(state.mode!==mode){state.mode=mode;state.age=0}
 state.time+=step;state.age+=step;
 let lean=0,roll=0,lift=0;
 const t=state.time,p=unit(m.ap),d=unit(m.dodgeProgress),hit=unit(m.hitProgress),side=Math.sign(m.side||1),speed=unit((m.speed||0)/3);
 const pulse=wave(p),early=wave(Math.min(1,p*2)),late=wave(Math.max(0,p*2-1));
 if(mode==='idle'){lean=.018*Math.sin(t*3.1);roll=.014*Math.sin(t*2.2);lift=.012*(1+Math.sin(t*3.1))*.5}
 else if(mode==='run'||mode==='move'||mode==='walk'){lean=.085*speed*(m.forward<-.2?-1:1);roll=.045*speed*Math.sin(t*13)+.04*clamp(m.side,-1,1)*speed;lift=.022*speed*Math.abs(Math.sin(t*13))}
 else if(mode==='charge'){lean=-.085;roll=.022*Math.sin(t*13);lift=.022*(1+Math.sin(t*8))*.5}
 else if(mode==='wind'){lean=-.10*unit(m.enemyWind??p);roll=.045*unit(m.enemyWind??p)}
 else if(['rush','attack','strike'].includes(mode)){lean=-.09*early+.16*late;roll=.055*pulse*(m.kind==='rush'?1:-1);lift=(m.kind==='rush'?.065:.035)*pulse}
 else if(mode==='dodge'){lean=.035*wave(d);roll=.19*side*wave(d);lift=.075*wave(d)}
 else if(mode==='guard'){lean=-.075;roll=.018*Math.sin(t*5)}
 else if(mode==='hit'){lean=-.20*(1-hit)*Math.exp(-state.age*3);roll=.085*Math.sin(hit*Math.PI*2)*(1-hit);lift=.06*wave(hit)}
 const off=reduced||['intro','win','faint','ko','lose'].includes(mode);
 if(off){state.lean=state.roll=state.lift=0;return {lean:0,roll:0,lift:0}}
 const k=1-Math.exp(-step*(mode==='hit'?25:18));
 state.lean+=(lean-state.lean)*k;state.roll+=(roll-state.roll)*k;state.lift+=(lift-state.lift)*k;
 return {lean:state.lean,roll:state.roll,lift:Math.max(0,state.lift)};
}
