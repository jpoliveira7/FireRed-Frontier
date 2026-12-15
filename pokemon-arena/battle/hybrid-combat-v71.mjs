// Hybrid combat: bounded defensive actions, independent input ownership, and public-action initiative.
export const EVADE71={cost:45,perfectCost:100,cooldown:1.05};
export function evadePlan71({playing,stun=0,dodge=0,cooldown=0,energy=0,active=null,telegraph=false,precise=false,dedicated=false,lesson=false}){
 if(!playing||stun>0||dodge>0||cooldown>0||active?.kind==='super')return null;
 const perfect=!!precise&&telegraph&&energy>=99.99;
 if(active&&!active.hit&&!perfect)return null;
 if(lesson||!dedicated){if(!telegraph||energy<99.99)return null;}
 else if(energy<EVADE71.cost)return null;
 return {perfect,cost:perfect||lesson||!dedicated?100:EVADE71.cost,cd:lesson?0:EVADE71.cooldown};
}
export function canOverlap71(active,profile){
 if(!active)return true;
 if(active.kind==='super')return !!active.hit;
 if(active.hit||active.kind==='guard')return true;
 return !!profile.flow71&&(!!active.launched||active.t/Math.max(.01,active.dur)>=.25);
}
export function stickVector71(x,y,cx,cy,radius){
 const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy),r=Math.max(1,radius),scale=d>r?r/d:1;
 return {x:dx*scale,y:dy*scale,active:d>=r*.18};
}
export function canQueueInput71(queue,id){return queue.length<2&&(id===-1||!queue.includes(id));}

export function freeMovement711(active,lesson=false){
 return !active||(!lesson&&['shot','bolt'].includes(active.kind)&&active.launched===true);
}
export function moveRate711(active,recovery=0){
 return active?.launched===true?.76:recovery>0?.84:1;
}
export function dodgeHint711({attack,full,normal,perfect}){
 if(!attack)return normal?'ESQUIVA PRONTA':'A RECUPERAR ESQUIVA';
 return perfect?'ESQUIVA PERFEITA':full?'ESQUIVA AGORA':normal?'DESVIO DISPONÍVEL':'SEM ESQUIVA';
}
