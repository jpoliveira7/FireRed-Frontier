// Render-only locomotion cadence, independent of the simulation and clip choice.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
const moving=new Set(['walk','run','move']);
export function gait724(state,{mode,speed=0,height=1,distance=0,dt=0,reset=false,tempo=1}={}){
 const step=clamp(dt,0,.1);
 if(reset||!Number.isFinite(state.rate)){state.rate=1;return 1;}
 if(!moving.has(mode)){state.rate=1;return 1;}
 if(step===0)return state.rate;
 // A large discontinuity is a presentation reset, not a sprint.
 if(distance>=.7){state.rate=1;return 1;}
 const target=clamp(speed/(2.1+.65*clamp(height,.08,8))*clamp(tempo,.85,1.15),.35,1.45);
 state.rate+=(target-state.rate)*(1-Math.exp(-step*12));
 return state.rate;
}
// Maps the rival's wind and strike onto the native attack clip. All frames
// follow the actual simulation phase; no simulation state is changed.
export function rivalPhase724({mode,kind,wind=0,strike=0,launch=.23/1.02}={}){
 const peak=kind==='melee'?.54:.42;
 if(mode==='wind')return .24*clamp(wind,0,1);
 const t=clamp(strike,0,1),release=clamp(launch,.01,.95);
 return t<release?.24+(peak-.24)*t/release:peak+(1-peak)*(t-release)/(1-release);
}
