// Observed behaviour only. Does not read future input or modify damage, costs or attack windows.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
const groups={aggressive:[57,68,123,128,214,246,248,296,335,448,454,744,745,937,959,1006],defensive:[80,82,132,183,194,195,197,242,331,382,417,706,778,1000],opportunist:[25,52,93,94,100,133,156,196,200,215,333,418,658,701,887,999,10152],technical:[4,6,58,59,88,147,149,150,151,157,203,383,384,447,478,479,637,936]};
export function strategyStyle62(id){
 const n=Number(id);for(const [style,ids] of Object.entries(groups))if(ids.includes(n))return style;
 return ['technical','aggressive','defensive','opportunist'][Math.abs(Math.trunc(n)||0)%4];
}
export function observedPlan62(m={}){
 const total=Math.max(1,(m.melee||0)+(m.ranged||0)+(m.defense||0)),enough=m.samples>=2.2;
 if((m.blocks||0)>=1.6||(m.defense||0)>=2)return 'guarding';
 if((m.evades||0)>=1.6)return 'evading';
 if((m.chargeTime||0)>=.85)return 'charging';
 if(enough&&(m.melee||0)/total>.62)return 'close';
 if(enough&&(m.ranged||0)/total>.62)return 'distance';
 return 'balanced';
}
const styles={aggressive:{range:-.28,flank:.36,melee:1.24,quick:1.12,ranged:.90,power:1},defensive:{range:.32,flank:.31,melee:.82,quick:1,ranged:1.22,power:.88},opportunist:{range:.05,flank:.57,melee:1,quick:1.13,ranged:1,power:1},technical:{range:.12,flank:.47,melee:1,quick:1,ranged:1.12,power:1.12}};
export function rivalPlan62(style,m={},hard=false){
 const p=styles[style]||styles.technical,read=observedPlan62(m),k=hard?1:.65,offset=read==='close'?.22:read==='distance'?-.18:0;
 return {read,range:clamp((p.range+offset)*k,-.45,.55),flank:clamp((.48+(p.flank-.48)*k)+(read==='distance'?.07*k:0),.28,.65),weights:{melee:p.melee,quick:p.quick,ranged:p.ranged,power:p.power}};
}
export function biasWeights62(weights,plan,{near=false,charge=false,hard=false}={}){
 const out={...weights};if(!plan)return out;
 const k=hard?1:.65;
 for(const a of Object.keys(out)){out[a]*=1+((plan.weights?.[a]??1)-1)*k;}
 if(plan.read==='guarding'){out.quick*=1+.14*k;out.power*=1-.12*k;}
 else if(plan.read==='evading'){out.ranged*=1+.09*k;if(near)out.melee*=1+.13*k;}
 else if(plan.read==='distance'&&near)out.melee*=1+.13*k;
 else if(plan.read==='close'&&!near)out.ranged*=1+.14*k;
 else if(plan.read==='charging'&&charge)out.quick*=1+.13*k;
 return out;
}
