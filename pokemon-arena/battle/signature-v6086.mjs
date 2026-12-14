// Presentation-only character accents. Native clips and combat phase remain authoritative.
const profiles={"4":["flare",1.1,0.58,0.98],"6":["wing",0.91,1.14,0.91],"25":["electric",1.23,0.63,1.12],"52":["claw",1.23,0.62,1.07],"57":["brawler",1.22,0.93,1.13],"58":["quadruped",1.17,0.68,1.04],"59":["quadruped",1.03,1.12,0.91],"68":["brawler",0.96,1.17,0.88],"80":["heavy",0.72,1.1,0.63],"82":["orb",0.83,0.77,0.71],"88":["ooze",0.72,1.04,0.6],"93":["ghost",1.13,0.59,1.03],"94":["ghost",1.01,0.92,1.08],"100":["orb",1.26,0.55,0.95],"123":["blade",1.2,0.87,1.13],"128":["horn",1.05,1.18,0.88],"132":["ooze",0.85,0.56,0.81],"133":["quadruped",1.17,0.57,1],"147":["serpent",1.04,0.54,0.91],"149":["wing",0.83,1.1,0.76],"150":["psychic",0.91,1.06,0.82],"151":["psychic",1.06,0.42,1.12],"156":["flare",1.04,0.87,0.94],"157":["flare",0.91,1.07,0.83],"183":["hop",1.1,0.62,0.97],"194":["hop",1.02,0.68,0.85],"195":["gentle",0.77,0.91,0.69],"196":["psychic",1.06,0.59,0.88],"197":["quadruped",0.91,0.73,0.77],"200":["ghost",0.88,0.5,1.03],"203":["quadruped",1.04,0.85,0.91],"214":["horn",0.94,1.12,0.88],"215":["claw",1.22,0.72,1.12],"242":["gentle",0.79,0.72,0.68],"246":["heavy",0.98,0.83,0.91],"248":["heavy",0.77,1.22,0.71],"296":["brawler",0.88,1.05,0.72],"331":["sway",1.04,0.65,0.82],"333":["wing",1.1,0.55,0.95],"335":["claw",1.16,0.9,1.08],"382":["swim",0.73,1.22,0.7],"383":["heavy",0.74,1.25,0.67],"384":["serpent",0.92,1.13,0.85],"417":["hop",1.25,0.44,1.15],"418":["hop",1.2,0.65,1.06],"447":["martial",1.2,0.8,1.12],"448":["martial",1.16,0.91,1.03],"454":["martial",1.08,0.83,0.97],"478":["ghost",0.91,0.61,0.86],"479":["orb",1.14,0.42,1.04],"637":["wing",0.84,0.85,0.82],"658":["martial",1.25,0.78,1.18],"701":["martial",1.2,0.74,1.16],"706":["ooze",0.78,1.17,0.73],"744":["quadruped",1.22,0.62,1.1],"745":["quadruped",1.19,0.84,1.02],"778":["sway",0.88,0.65,1.15],"887":["serpent",1.18,0.82,1.13],"936":["cannon",0.91,1.06,0.83],"937":["blade",1.09,0.94,1.09],"959":["hammer",0.86,1.16,0.89],"999":["hop",1.18,0.42,1.08],"1000":["sway",1.08,0.66,1.1],"1006":["blade",1.12,0.83,1],"10152":["quadruped",1.13,0.91,1.07]};
const styles={"sway":[0.045,0.055,0.01,0.58],"brawler":[0.1,0.065,0.016,0.54],"hop":[0.055,0.043,0.045,0.53],"claw":[0.08,0.105,0.02,0.54],"martial":[0.085,0.08,0.026,0.54],"wing":[0.052,0.065,0.04,0.48],"gentle":[0.036,0.025,0.02,0.5],"flare":[0.068,0.035,0.017,0.48],"horn":[0.12,0.022,0.012,0.54],"ghost":[0.04,0.075,0.026,0.46],"ooze":[0.046,0.028,0.007,0.52],"quadruped":[0.085,0.035,0.014,0.54],"psychic":[0.034,0.025,0.025,0.42],"blade":[0.074,0.12,0.021,0.54],"heavy":[0.11,0.034,0.008,0.54],"hammer":[0.12,0.1,0.018,0.54],"orb":[0.026,0.082,0.022,0.45],"swim":[0.06,0.05,0.024,0.48],"serpent":[0.065,0.085,0.029,0.49],"cannon":[0.055,0.024,0.008,0.42],"electric":[0.066,0.059,0.03,0.45]};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:0));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const pulse=(u,a,b,c)=>smooth((u-a)/(b-a))*(1-smooth((u-b)/(c-b)));
const attacks=new Set(['wind','strike','attack','rush']),moving=new Set(['move','run','walk']);
export const signatureIds6086=Object.freeze(Object.keys(profiles).map(Number));
export function signatureProfile6086(id){const p=profiles[id];if(!p)return null;const [style,tempo,mass,agility]=p,[lean,roll,lift,peak]=styles[style];return {id:Number(id),style,tempo,mass,agility,lean,roll,lift,peak,seed:(Math.imul(Number(id),2654435761)>>>0)/4294967296*Math.PI*2};}
export function signatureFrame6086(state,id,mode,dt,m={},options={}){
 const p=signatureProfile6086(id),zero={lean:0,roll:0,lift:0};
 if(!p)return zero;
 const step=clamp(dt,0,.1),reset=!!m.reset;
 if(reset||!Number.isFinite(state.time)){state.time=0;state.age=0;state.mode=mode;state.id=id;}
 if(state.id!==id){state.id=id;state.time=0;state.age=0;state.mode=mode;}
 if(state.mode!==mode){state.mode=mode;state.age=0;}
 if(!options.reduced&&!options.capture){state.time+=step;state.age+=step;}
 if(options.reduced||options.capture||['faint','ko','lose'].includes(mode))return zero;
 const t=state.time*p.tempo,age=state.age,height=Math.max(.08,Number.isFinite(m.height)?m.height:1.4);
 const body={lean:0,roll:0,lift:0},side=m.actorSide?-1:1;
 if(mode==='idle'||mode==='guard'){
  const guard=mode==='guard'?.40:1,w=Math.sin(t*2.35+p.seed),q=Math.sin(t*1.65+p.seed*.7);
  body.lean=p.lean*.18*w*guard;body.roll=p.roll*.20*q*guard;
 }else if(moving.has(mode)){
  const speed=clamp((m.speed||0)/4),w=Math.sin(t*5.2+p.seed);
  body.lean=p.lean*.28*speed*(m.forward<-.15?-1:1);body.roll=p.roll*.24*w*speed;
 }else if(attacks.has(mode)&&m.kind){
  const u=clamp(m.ap),melee=mode==='rush'||['basic','rush','melee','lunge'].includes(m.kind),peak=melee?.54:.42;
  const prep=pulse(u,0,Math.max(.09,peak*.60),peak);
  const release=pulse(u,peak-.13,peak,Math.min(.92,peak+.28));
  const recovery=pulse(u,peak,peak+.13,1);
  body.lean=p.lean*(.66*release-.44*prep-.16*recovery);
  body.roll=side*p.roll*p.agility*(.72*release-.42*prep);
  body.lift=height*p.lift*release*(melee?1:.50);
  // Individual body language is additive; all impacts retain the engine's contact phase.
  const anticipation=pulse(u,0,Math.min(peak-.02,Math.max(.09,p.peak*.56)),peak);
  const tail=pulse(u,peak,peak+.09,Math.min(1,peak+.38));
  switch(p.style){
   case 'hammer':body.roll+=side*.055*(release-anticipation);body.lean-=.035*anticipation;break;
   case 'horn':body.lean+=.036*release-.025*anticipation;body.roll*=.35;break;
   case 'blade':case 'claw':body.roll+=side*.034*(release-tail)*(Math.abs(Math.trunc(m.style||0))%2?-1:1);break;
   case 'brawler':case 'martial':body.lean+=.027*release;body.roll+=side*.023*(release-tail);break;
   case 'wing':case 'swim':body.roll+=side*.028*(anticipation-tail);body.lift+=height*.009*anticipation;break;
   case 'serpent':body.roll+=side*.038*(anticipation-release+tail*.5);break;
   case 'psychic':case 'cannon':body.lean-=.023*anticipation;body.roll*=.48;break;
   case 'electric':body.roll+=side*.023*release*Math.sin(u*Math.PI*8);break;
   case 'ghost':case 'orb':body.roll+=side*.025*(anticipation-tail);body.lean*=.65;break;
   case 'heavy':body.lean+=.034*release-.028*anticipation;body.lift*=.45;break;
   case 'hop':body.lift+=height*.012*anticipation;break;
   case 'ooze':body.roll*=.45;body.lift*=.4;body.lean+=.02*tail;break;
   case 'flare':body.lean-=.024*anticipation;body.lean+=.022*release;break;
   case 'quadruped':body.lean+=.023*release;body.roll*=.65;break;
   case 'sway':body.roll+=side*.025*(anticipation-release);break;
   case 'gentle':body.lean*=.75;body.roll*=.75;break;
  }
 }else if(mode==='hit'){
  const u=clamp(m.hitProgress),k=pulse(u,0,.20,.82);
  body.lean=-p.lean*.72*k/Math.sqrt(p.mass);body.roll=side*p.roll*.40*k;
 }else if(mode==='dodge'){
  const u=clamp(m.dodgeProgress),k=Math.sin(Math.PI*u);
  body.roll=-Math.sign(m.side||side)*p.roll*.65*k*p.agility;
  body.lean=-p.lean*.20*k;
 }else if(mode==='win'||mode==='intro'){
  const u=clamp(age/(mode==='win'?1.5:1.1)),k=Math.sin(Math.PI*u);
  body.roll=p.roll*.28*k*Math.sin(u*Math.PI*2+p.seed);
  body.lean=-p.lean*.25*k;
  body.lift=height*p.lift*.48*k;
 }
 return body;
}
export function signaturePose6086(base,state,id,mode,dt,m={},options={}){
 const accent=signatureFrame6086(state,id,mode,dt,m,options);
 return {...base,lean:(base.lean||0)+accent.lean,roll:(base.roll||0)+accent.roll,lift:Math.max(0,(base.lift||0)+accent.lift)};
}
