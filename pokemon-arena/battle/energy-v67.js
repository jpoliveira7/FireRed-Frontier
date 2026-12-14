(function(g){'use strict';
const MAX_ENERGY=6,RECHARGE_MS=1800000;
const partCount=p=>Math.max(0,Math.min(9,Math.floor((Number.isFinite(p)?p:0)/40)));
const valid=n=>Number.isSafeInteger(n)&&n>=0;
function energyState(raw,now,progress=0){
 if(!valid(now))throw Error('Relógio inválido');
 const parts=partCount(progress);
 if(!raw||!Number.isInteger(raw.energy)||raw.energy<0||raw.energy>6||!valid(raw.anchor)||!Number.isInteger(raw.claimed)||raw.claimed<0||raw.claimed>9)return {energy:6,anchor:now,claimed:parts};
 const t=Math.max(now,raw.anchor);
 if(parts>raw.claimed)return {energy:6,anchor:t,claimed:parts};
 const energy=Math.min(6,raw.energy+Math.floor((t-raw.anchor)/RECHARGE_MS));
 return {energy,anchor:energy===6?t:raw.anchor+(energy-raw.energy)*RECHARGE_MS,claimed:raw.claimed};
}
function spendEnergy(raw,now,p=0){const s=energyState(raw,now,p);return s.energy?{ok:true,state:{...s,energy:s.energy-1}}:{ok:false,state:s}}
function nextEnergyMs(s,now){return s.energy===6?0:Math.max(0,s.anchor+RECHARGE_MS-now)}
function createAdventureStore(storage,key='arena.adventure63.v1'){
 function operate(now,p,spend){try{const old=storage.getItem(key),raw=JSON.parse(old||'null'),q=spend?spendEnergy(raw,now,p):{ok:true,state:energyState(raw,now,p)};const next=JSON.stringify(q.state);if(old!==next)storage.setItem(key,next);return q}catch{return {ok:false,unavailable:true,state:null}}}
 return {read:(now,p)=>operate(now,p,false),spend:(now,p)=>operate(now,p,true)};
}

 const ARENA_MAX=5,ARENA_MS=3600000;
 const arenaKey=id=>'arena.combat67.v1:'+id;
 function arenaState(raw,now){if(!valid(now))throw Error('Relógio inválido');if(!raw||!Number.isInteger(raw.energy)||raw.energy<0||raw.energy>ARENA_MAX||!valid(raw.anchor))return {energy:ARENA_MAX,anchor:now};const t=Math.max(now,raw.anchor),n=Math.min(ARENA_MAX,raw.energy+Math.floor((t-raw.anchor)/ARENA_MS));return {energy:n,anchor:n===ARENA_MAX?t:raw.anchor+(n-raw.energy)*ARENA_MS}}
 function readAdventure(storage,now,progress){try{const s=energyState(JSON.parse(storage.getItem('arena.adventure63.v1')||'null'),now,progress);return {energy:s.energy,max:MAX_ENERGY,next:nextEnergyMs(s,now)}}catch{return null}}
 function readArena(storage,id,now){try{const s=arenaState(JSON.parse(storage.getItem(arenaKey(id))||'null'),now);return {energy:s.energy,max:ARENA_MAX,next:s.energy===ARENA_MAX?0:Math.max(0,s.anchor+ARENA_MS-now)}}catch{return null}}
 function spendArena(storage,id,now){try{const key=arenaKey(id),s=arenaState(JSON.parse(storage.getItem(key)||'null'),now);if(!s.energy)return false;storage.setItem(key,JSON.stringify({...s,energy:s.energy-1}));return true}catch{return false}}
 g.ArenaEnergy67=Object.freeze({readAdventure,readArena,spendArena,arenaState,ARENA_MAX,ARENA_MS});
 })(globalThis);
