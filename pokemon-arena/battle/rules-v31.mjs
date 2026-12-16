export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const basicAction=(distance)=>distance>1.75?{cost:3,dmg:7,dur:.95,name:'Descarga rápida',kind:'shot'}:{cost:3,dmg:8,dur:.95,name:'Ataque básico',kind:'basic'};
export const scaledDamage=(n,combo)=>Math.max(1,Math.round(n*Math.max(.55,1-(combo-1)*.12)));
export const isMelee=k=>k==='basic'||k==='rush';
export const isRanged=k=>['shot','bolt','super'].includes(k);
export function createProjectile(a,player,enemy){const dx=enemy.x-player.x,dz=enemy.z-player.z,len=Math.hypot(dx,dz)||.001;return {kind:a.kind,type:a.type,id:a.id,name:a.name,species:a.species,x:player.x+dx/len*.46,z:player.z+dz/len*.46,vx:dx/len*(a.kind==='shot'?12:16),vz:dz/len*(a.kind==='shot'?12:16),life:1.6,r:a.kind==='super'?1.0:.52,dmg:a.dmg};}
// Sweep only the distance a projectile can actually travel before expiring.
export function stepProjectile(p,enemy,dt,radius=p.r){
 if(p.dead||!Number.isFinite(p.life)||p.life<=0)return 'miss';
 if(!Number.isFinite(dt)||dt<=0)return 'flying';
 if(![p.x,p.z,p.vx,p.vz,enemy.x,enemy.z,radius].every(Number.isFinite)||radius<0)return 'miss';
 const travel=Math.min(dt,p.life),x=p.x,z=p.z,dx=p.vx*travel,dz=p.vz*travel;
 p.x+=dx;p.z+=dz;p.life=Math.max(0,p.life-travel);
 const t=clamp(((enemy.x-x)*dx+(enemy.z-z)*dz)/(dx*dx+dz*dz||1),0,1);
 return Math.hypot(x+t*dx-enemy.x,z+t*dz-enemy.z)<=radius?'hit':p.life<=0||Math.abs(p.x)>15||Math.abs(p.z)>20?'miss':'flying';
}
export function canVanish(attack,vanish){return vanish>=99.99&&!!attack&&(attack.phase==='strike'&&!attack.hit||attack.phase==='wind'&&attack.t>=.95);}
export function canQueue(active,queue,combo){return !!active&&queue.length<2&&combo+queue.length+(active.hit?0:1)<4;}

// Swept relative contact: normal opposing shots cancel without passing through each other.
export function projectileClash69(a,b,dt){return a?.kind!=='super'&&projectileContact7319(a,b,dt);}
export function projectileContact7319(a,b,dt){if(!a||!b||a.dead||b.dead||a.life<=0||b.life<=0||!Number.isFinite(dt)||dt<=0)return false;const vx=a.vx-b.vx,vz=a.vz-b.vz,dx=a.x-b.x,dz=a.z-b.z;if(a.vx*b.vx+a.vz*b.vz>=0)return false;const t=clamp(-(dx*vx+dz*vz)/(vx*vx+vz*vz||1),0,Math.min(dt,a.life,b.life));return Math.hypot(dx+vx*t,dz+vz*t)<=.32;}

// Per-fighter, battle-local fatigue; changing attacks or taking a break resets the streak.
export function repeatedAttack69(fighter,id,now){const old=fighter.repeat69;const count=old?.id===id&&now>=old.at&&now-old.at<=6?Math.min(5,old.count+1):1;fighter.repeat69={id,at:now,count};return count>=3?Math.min(.24,.12+(count-3)*.06):0;}

// Follow ordinary target motion only during early preparation. Aim locks before
// the rival's first dodge window (22%); committed projectiles never home.
export function earlyAim722(a,target,{evading=false,lesson=false}={}){
 if(lesson||evading||!a||!['shot','bolt'].includes(a.kind)||a.launched||a.hit||!Number.isFinite(a.dur)||a.dur<=0||!Number.isFinite(a.t)||a.t<0||a.t/a.dur>.20)return null;
 if(!Number.isFinite(target?.x)||!Number.isFinite(target?.z))return null;
 return [target.x,target.z];
}

/** Symmetric clash resolution: higher class breaks through; comparable power cancels. */
export function resolveClash7319(a,b){
 const rank=k=>({shot:1,quick:1,bolt:2,ranged:2,power:2,super:3})[k]||1;
 const strength=x=>Number.isFinite(x.dmg)&&x.dmg>0?x.dmg:({shot:7,quick:7,bolt:18,ranged:18,power:22,super:45})[x.kind]||7;
 const ra=rank(a.kind),rb=rank(b.kind),pa=strength(a),pb=strength(b);
 if(ra===rb&&Math.max(pa,pb)/Math.min(pa,pb)<=1.20)return {winner:'tie',scale:0};
 const left=ra===rb?pa>pb:ra>rb;
 const gap=Math.abs(ra-rb);
 const scale=gap===2?.90:gap===1?.75:clamp(1-Math.min(pa,pb)/Math.max(pa,pb)*.45,.60,.90);
 return {winner:left?'left':'right',scale};
}
