import {rivalAttackCost,spendRivalEnergy,stepRivalEnergy} from './combat-balance-v606.mjs?v=610000';
import {perfectGuard} from './combos-v413.mjs?v=413000';
import {aim36} from './vision36.mjs';
import {rivalChoice,difficulty} from './difficulty-v36.mjs?v=710000';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const WIND=1.30,STRIKE=1.02,LAUNCH=.23;
export function advanceOpponent({player,enemy,enemyAttack,nextEnemy,elapsed,eHP,pHP,active,charge,dodge,guard,superCharge,hitStop,fx,enemyStun,playerStun,counterReady,playerMaxHP=pHP,enemyDamage=18,enemySlow=false,balancePriority=false,rivalEnergy=null,lesson=false,profile=difficulty('normal'),spacing405={contact:1.05,idle:1.75,playerRadius:.49,enemyRadius:.38}},dt,{notice,cue,beep,damage,onOutcome=()=>{}}){
 const ox=enemy.x,oz=enemy.z,dx=player.x-ox,dz=player.z-oz,dist=Math.hypot(dx,dz)||.001,ux=dx/dist,uz=dz/dist;
 function move(distance,speed){const x=clamp(player.x-ux*distance,-3.3,3.3),z=clamp(player.z-uz*distance,-6.5,6.1),vx=x-enemy.x,vz=z-enemy.z,len=Math.hypot(vx,vz);enemy.tx=x;enemy.tz=z;if(len>.001){const step=Math.min(len,speed*dt*(enemySlow?.65:1));enemy.x+=vx/len*step;enemy.z+=vz/len*step;}}
 function hit(a,miss){if(a.hit)return;a.hit=true;const before=pHP;let actual=false;onOutcome(a.kind,dodge>0?'evade':miss?'miss':guard>0?'block':enemyDamage===0?'immune':'hit');
 if(dodge>0){notice('ESQUIVA','good',.45);}
 else if(miss)notice('ATAQUE FALHADO','good',1.1);
 else if(guard>0){const perfect=perfectGuard(guard,lesson);if(!lesson&&!perfect&&a.kind==='power'&&enemyDamage>0){guard=0;actual=true;const n=Math.max(1,Math.round(enemyDamage*profile.damage*(a.power||1)*.45));pHP=Math.max(0,pHP-n);playerStun=.42;hitStop=Math.max(hitStop,.055);damage(before-pHP,'player');notice('GUARDA QUEBRADA','warn',1);cue('GUARDA QUEBRADA');}else{notice(perfect?'DEFESA PERFEITA':'DEFESA','good',1.2);cue('BLOQUEADO');superCharge=clamp(superCharge+(perfect?28:12),0,100);if(perfect)counterReady=1.8;}}
 else if(enemyDamage===0){cue('IMUNE');notice('SEM EFEITO','good',1.1);}else{actual=true;const n=Math.max(1,Math.round(enemyDamage*profile.damage*(a.power||1)));pHP=Math.max(0,pHP-n);playerStun=.42;hitStop=Math.max(hitStop,a.kind==='power'?.085:a.kind==='quick'?.04:.06);damage(before-pHP,'player');notice('GOLPE RECEBIDO','warn',1);beep(95,.16,'triangle',.08);}
 fx.push({loss:before-pHP,maxHP:playerMaxHP,blocked:guard>0&&dodge<=0&&!miss,defender:'player',melee:a.kind==='melee',fromX:ox,fromZ:oz,kind:actual?'enemy':'miss',type:a.moveType,x:player.x,z:player.z,t:0,dur:.68,actual});
 }
 const wasCharging=rivalEnergy?.charging;stepRivalEnergy(rivalEnergy,dt,{busy:!!enemyAttack||enemyStun>0||!!enemy.evade,slow:enemySlow});if(rivalEnergy?.charging&&!wasCharging&&!enemyAttack&&!enemyStun&&!enemy.evade)notice('RIVAL A CARREGAR ENERGIA','good',.8);
 if(enemyStun>0&&(!profile.flow71||!enemyAttack?.projectile)){enemyAttack=null;enemy.speed=0;enemy.mode='idle';nextEnemy=Math.max(nextEnemy,elapsed+(lesson?profile.recovery+.45:enemyStun+.12));return {enemyAttack,nextEnemy,pHP,superCharge,hitStop,playerStun,counterReady,guard};}
 if(!enemyAttack&&eHP>0&&!enemy.evade&&!rivalEnergy?.charging){const next=rivalChoice({profile:rivalEnergy?{...profile,energyBudget:rivalEnergy.value}:profile,player,enemy,charge,active:balancePriority?null:active,elapsed,nextEnemy});if(next&&spendRivalEnergy(rivalEnergy,rivalAttackCost(next.kind))){enemyAttack=next;if(balancePriority)enemyAttack.balanceProtected=true;notice(next.kind==='melee'?'RIVAL PREPARA INVESTIDA':next.kind==='power'?'RIVAL PREPARA GOLPE FORTE':next.kind==='quick'?'RIVAL PREPARA GOLPE RÁPIDO':'RIVAL PREPARA ATAQUE','warn',next.wind);beep(220,.15,'triangle',.04);}}
 if(enemyAttack){const a=enemyAttack;a.t+=dt;
 if(a.phase==='wind'&&a.t>=a.wind){a.phase='strike';a.t=0;aim36(player,a,profile.eye36);}
 else if(a.phase==='strike'){
 if(a.kind==='melee'&&!a.hit){move(spacing405.contact+.03,6.6);const reached=Math.hypot(player.x-enemy.x,player.z-enemy.z)<=spacing405.contact+.35;if(a.t>=a.launch&&(reached||a.t>=.92))hit(a,!reached);}
 if(a.kind!=='melee'&&a.t>=a.launch&&!a.projectile&&!a.hit){const vx=a.x-enemy.x,vz=a.z-enemy.z,n=Math.hypot(vx,vz)||1,speed=profile.projectile*(a.velocity||1);a.projectile={x:enemy.x+vx/n*Math.min(n*.5,spacing405.enemyRadius+.04),z:enemy.z+vz/n*Math.min(n*.5,spacing405.enemyRadius+.04),vx:vx/n*speed,vz:vz/n*speed,life:Math.min(2.4,n/speed+.45)};notice('ESQUIVA AGORA','warn',.9);beep(330,.12,'triangle',.04);}
 const p=a.projectile;if(p){const x=p.x,z=p.z;p.x+=p.vx*dt;p.z+=p.vz*dt;p.life-=dt;const vx=p.x-x,vz=p.z-z,k=clamp(((player.x-x)*vx+(player.z-z)*vz)/(vx*vx+vz*vz||1),0,1);if(Math.hypot(x+vx*k-player.x,z+vz*k-player.z)<=spacing405.playerRadius+.13){hit(a,false);a.projectile=null;}else if(p.life<=0){hit(a,true);a.projectile=null;}}
 if(a.t>=STRIKE&&!a.projectile){if(!a.hit)hit(a,true);a.phase='retreat';a.t=0;}
 }else if(a.phase==='retreat'){if(a.kind==='melee')move(spacing405.idle,5.4);if(a.t>=profile.recovery){enemyAttack=null;nextEnemy=elapsed+profile.rest+Math.random()*(profile.flow71?.35:.7);}}
 }
 if(enemyAttack){enemy.speed=Math.hypot(enemy.x-ox,enemy.z-oz)/Math.max(dt,.001);enemy.mode=enemyAttack.phase==='strike'?'attack':enemyAttack.phase==='retreat'&&enemy.speed>.1?'run':'idle';}else if(enemy.evade){enemy.mode='dodge';}
 // Engine owns collision resolution once per simulation step.
 return {enemyAttack,nextEnemy,pHP,superCharge,hitStop,playerStun,counterReady,guard};
}
