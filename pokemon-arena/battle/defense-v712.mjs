// Competitive defensive timing. Uses only committed, visible attacks.
export const DEFENSE712=Object.freeze({dodgeDuration:.52,invulnerability:.24,guardWindow:.22,guardDuration:.82,normalGuardDamage:.22,heavyGuardDamage:.45,normalCounter:1.16,perfectCounter:1.35});
export function dodgeProtection712(left,lesson=false){return left>0&&(lesson||left>DEFENSE712.dodgeDuration-DEFENSE712.invulnerability)}
export function guardResult712({guard,kind,damage,lesson=false,timed=false}){
 if(guard<=0)return null;
 const perfect=lesson||(timed?guard>=DEFENSE712.guardDuration-DEFENSE712.guardWindow:guard>=.60);
 if(perfect)return {perfect:true,breaks:false,loss:0,counter:1.8};
 const heavy=kind==='power'&&damage>0;
 return {perfect:false,breaks:heavy,loss:damage>0?Math.max(1,Math.round(damage*(heavy?DEFENSE712.heavyGuardDamage:DEFENSE712.normalGuardDamage))):0,counter:0};
}
export function defensiveCancel712({active,recovery=0,stun=0,dodge=0,energy=0,playing=true,lesson=false}){
 if(!playing||stun>0||dodge>0||energy<8)return false;
 if(lesson)return !active&&recovery<=0;
 return (!active&&recovery<=.20)||!!(active&&active.kind!=='super'&&active.kind!=='guard'&&active.hit&&!active.projectilePending712);
}
export function feintPlan712({kind,dist,contact=1.05,energy,elapsed,last=-Infinity,style,evades=0,blocks=0,random=Math.random}){
 if(!['melee','quick','ranged'].includes(kind)||energy<24||elapsed-last<8||dist>contact+3.0||dist<contact+.15)return false;
 const chance=Math.min(.30,(style==='opportunist'?.15:.06)+Math.min(4,evades+blocks)*.035);
 return random()<chance;
}
export function feintStep712(a,dt){
 if(!a.feint712||a.feintDone712||a.phase!=='wind')return false;
 if(a.t+dt<a.wind*.58)return false;
 a.feintDone712=true;a.t=a.wind*.19;return true;
}
export function counterScale712(quality){return quality==='normal'?DEFENSE712.normalCounter:DEFENSE712.perfectCounter}
