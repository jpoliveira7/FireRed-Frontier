export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const basicAction=(distance)=>distance>1.75?{cost:3,dmg:7,dur:.95,name:'Descarga rápida',kind:'shot'}:{cost:3,dmg:8,dur:.95,name:'Ataque básico',kind:'basic'};
export const scaledDamage=(n,combo)=>Math.max(1,Math.round(n*Math.max(.55,1-(combo-1)*.12)));
export const isMelee=k=>k==='basic'||k==='rush';
export const isRanged=k=>['shot','bolt','super'].includes(k);
export function createProjectile(a,player,enemy){const dx=enemy.x-player.x,dz=enemy.z-player.z,len=Math.hypot(dx,dz)||.001;return {kind:a.kind,type:a.type,id:a.id,name:a.name,species:a.species,x:player.x+dx/len*.46,z:player.z+dz/len*.46,vx:dx/len*(a.kind==='shot'?12:16),vz:dz/len*(a.kind==='shot'?12:16),life:1.6,r:a.kind==='super'?1.0:.52,dmg:a.dmg};}
export function stepProjectile(p,enemy,dt){const x=p.x,z=p.z;p.x+=p.vx*dt;p.z+=p.vz*dt;p.life-=dt;const dx=p.x-x,dz=p.z-z,t=clamp(((enemy.x-x)*dx+(enemy.z-z)*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x+t*dx-enemy.x,z+t*dz-enemy.z)<=p.r?'hit':p.life<=0||Math.abs(p.x)>15||Math.abs(p.z)>20?'miss':'flying';}
export function canVanish(attack,vanish){return vanish>=99.99&&!!attack&&(attack.phase==='strike'&&!attack.hit||attack.phase==='wind'&&attack.t>=.95);}
export function canQueue(active,queue,combo){return !!active&&queue.length<2&&combo+queue.length+(active.hit?0:1)<4;}

// Swept relative contact: normal opposing shots cancel without passing through each other.
export function projectileClash69(a,b,dt){if(!a||!b||a.dead||b.dead||a.kind==='super'||a.life<=0||b.life<=0||!Number.isFinite(dt)||dt<=0)return false;const vx=a.vx-b.vx,vz=a.vz-b.vz,dx=a.x-b.x,dz=a.z-b.z;if(a.vx*b.vx+a.vz*b.vz>=0)return false;const t=clamp(-(dx*vx+dz*vz)/(vx*vx+vz*vz||1),0,dt);return Math.hypot(dx+vx*t,dz+vz*t)<=.32;}

// Per-fighter, battle-local fatigue; changing attacks or taking a break resets the streak.
export function repeatedAttack69(fighter,id,now){const old=fighter.repeat69;const count=old?.id===id&&now>=old.at&&now-old.at<=6?Math.min(5,old.count+1):1;fighter.repeat69={id,at:now,count};return count>=3?Math.min(.24,.12+(count-3)*.06):0;}
