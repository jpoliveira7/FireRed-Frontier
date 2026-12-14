export const DAILY_XP=500,DAILY_BALLS=30,DAY_MS=86400000;
export const dailyDay=t=>Math.floor(t/DAY_MS);
const opponents=[150,384,6,448,959,68,658,383,382,149,94,1006,937,248,637,197,196,706,936];
export const dailyOpponent=day=>opponents[((day%opponents.length)+opponents.length)%opponents.length];
const last=s=>Number.isSafeInteger(s?.claimedDay)?s.claimedDay:-1;
export const canClaim=(s,day)=>Number.isSafeInteger(day)&&day>=0&&day>last(s);
export function validVictory(p){return p?.result===1&&Number.isFinite(p.hp)&&p.hp>0&&p.hp<=1&&p.enemyHp===0&&Number.isFinite(p.seconds)&&p.seconds>=0&&p.seconds<=90}
export function dailyReward(s,day,current){if(!canClaim(s,day)||day!==current)return {ok:false};return {ok:true,state:{claimedDay:day},xp:DAILY_XP,balls:DAILY_BALLS}}
