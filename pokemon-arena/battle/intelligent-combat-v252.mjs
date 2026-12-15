// 31.33 — adaptive, bounded rival memory; all observations are public battle events.
const cap=(x,a,b)=>Math.max(a,Math.min(b,x));
export function createMind(){return {seen:null,checked:null,melee:0,ranged:0,defense:0,charging:false,chargeTime:0,evades:0,blocks:0,samples:0,lastKind:'',repeat:0,counterAt:0,followUp:false,chain:0,observedAt:0,adaptation:'Equilibrado'}}
export function observeMind(m,active,charge,dt=0,elapsed=0){
 const decay=Math.exp(-Math.max(0,Math.min(.1,dt))/22);
 for(const k of ['melee','ranged','defense','evades','blocks','samples'])m[k]*=decay;
 if(active&&active!==m.seen){m.seen=active;const kind=['basic','rush'].includes(active.kind)?'melee':active.kind==='guard'?'defense':'ranged';m[kind]=Math.min(8,m[kind]+1);m.samples=Math.min(12,m.samples+1);m.repeat=kind===m.lastKind?Math.min(5,m.repeat+1):1;m.lastKind=kind;m.observedAt=elapsed;}
 m.chargeTime=charge?Math.min(5,m.chargeTime+dt):Math.max(0,m.chargeTime-dt*1.6);m.charging=!!charge;
}
export function observeDefense(m,kind){if(kind==='dodge')m.evades=Math.min(5,m.evades+1);else if(kind==='block')m.blocks=Math.min(5,m.blocks+1)}
const meleeIds=new Set([57,68,123,246,248,448,454,701,744,745,937,959,1006,10152]);
const tankIds=new Set([80,195,197,706,778,417,82,248]);
const speedIds=new Set([25,52,94,100,196,658,701,745,887,10152]);
export function tacticalProfile(base,mon,hp,m,lesson=false){
 if(lesson||base.label==='Treino')return base;
 const hard=base.label==='Desafio',types=mon.types||[],close=meleeIds.has(mon.id)||types.includes('fighting'),tank=tankIds.has(mon.id),speed=speedIds.has(mon.id),far=!close&&types.some(t=>['psychic','electric','water','ice','ghost','fairy','fire'].includes(t)),phase=mon.boss?(hp<=.3?2:hp<=.6?1:0):0;
 const total=Math.max(1,m.melee+m.ranged+m.defense),ready=m.samples>=2.2,melee=ready&&m.melee/total>.62,ranged=ready&&m.ranged/total>.62,guarding=m.blocks>=1.6||m.defense>=1.8,evading=m.evades>=1.6,charging=m.chargeTime>=.75;
 const scale=hard?1:.62; m.adaptation=charging?'Pressão sobre carga':guarding?'Quebra de ritmo':evading?'Ataques variados':melee?'Manter distância':ranged?'Aproximação lateral':tank?'Defesa':close?'Corpo a corpo':far?'Distância':'Equilibrado';
 return {...base,meleeChance:cap((close?.48:far?.10:.23)+(ranged?.18*scale:0)-(melee?.12*scale:0),.06,hard?.74:.60),
 range:cap(base.range+(close?-1.35:far?.45:0)+(melee?.55*scale:0)-(ranged?.45*scale:0),2.65,5.5),
 pressure:cap(base.pressure+(close?.05:0)+(charging?.20*scale:0)+(guarding?.04:0)+phase*.035,0,.68),
 guard:cap(base.guard+(tank?.045:0)+(melee?.09*scale:0)+(ranged?.035:0),0,hard?.42:.28),
 rest:cap(base.rest-(charging?.30*scale:0)-(m.followUp?.24:0)-phase*.10,base.flow71?.68:1.35,3.8),
 aim:cap(base.aim+(ranged?.025:0),0,.22),
 evadeChance:cap((hard?.58:.36)+(speed?.07:0)+(ranged?.14*scale:0)+(m.repeat>=3&&ready?.05:0),.15,hard?.75:.56),
 evadeCD:cap((hard?2.8:3.7)-(speed?.25:0),2.5,4.2),
 quickBias:charging?.20*scale:guarding?.12*scale:0,
 powerBias:evading?-.16:guarding?-.08:0,
 move:cap(base.move*(speed?1.12:tank?.90:1),.85,base.flow71?2.15:1.85),
 adaptation:m.adaptation};
}
export function counterWindow(m,active,elapsed,next,stun,attack,enabled){if(!enabled||!active||!active.hit||active.kind==='guard'||m.checked===active)return next;m.checked=active;if(stun>0||attack||elapsed<m.counterAt)return next;m.counterAt=elapsed+4.5;return Math.min(next,elapsed+.42)}
export function rivalChain(m,beforeHP,afterHP,ended,enabled){if(!enabled){m.followUp=false;m.chain=0;return}if(afterHP<beforeHP&&!m.followUp&&m.chain===0){m.followUp=true;m.chain=1}else if(ended){if(m.followUp)m.followUp=false;else m.chain=0}}
