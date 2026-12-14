export const MAX_ENERGY=6,RECHARGE_MS=1800000;
const partCount=p=>Math.max(0,Math.min(9,Math.floor((Number.isFinite(p)?p:0)/40)));
const valid=n=>Number.isSafeInteger(n)&&n>=0;
export function energyState(raw,now,progress=0){
 if(!valid(now))throw Error('Relógio inválido');
 const parts=partCount(progress);
 if(!raw||!Number.isInteger(raw.energy)||raw.energy<0||raw.energy>6||!valid(raw.anchor)||!Number.isInteger(raw.claimed)||raw.claimed<0||raw.claimed>9)return {energy:6,anchor:now,claimed:parts};
 const t=Math.max(now,raw.anchor);
 if(parts>raw.claimed)return {energy:6,anchor:t,claimed:parts};
 const energy=Math.min(6,raw.energy+Math.floor((t-raw.anchor)/RECHARGE_MS));
 return {energy,anchor:energy===6?t:raw.anchor+(energy-raw.energy)*RECHARGE_MS,claimed:raw.claimed};
}
export function spendEnergy(raw,now,p=0){const s=energyState(raw,now,p);return s.energy?{ok:true,state:{...s,energy:s.energy-1}}:{ok:false,state:s}}
export function nextEnergyMs(s,now){return s.energy===6?0:Math.max(0,s.anchor+RECHARGE_MS-now)}
export function createAdventureStore(storage,key='arena.adventure63.v1'){
 function operate(now,p,spend){try{const old=storage.getItem(key),raw=JSON.parse(old||'null'),q=spend?spendEnergy(raw,now,p):{ok:true,state:energyState(raw,now,p)};const next=JSON.stringify(q.state);if(old!==next)storage.setItem(key,next);return q}catch{return {ok:false,unavailable:true,state:null}}}
 return {read:(now,p)=>operate(now,p,false),spend:(now,p)=>operate(now,p,true)};
}
