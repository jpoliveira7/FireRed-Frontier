// Telegraph-based evasion; no invulnerability, teleport or automatic hit cancellation.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const tactics={easy:{chance:.12,cd:4.8,speed:2.4,travel:1.05},normal:{chance:.46,cd:3.2,speed:3.8,travel:1.6},hard:{chance:.68,cd:2.4,speed:4.3,travel:1.85}};
export function rivalStep(enemy,player,active,dt,elapsed,profile,{stun=0,attack=null,slow=false,lesson=false,freeMove=false,random=Math.random}={}){
 const p=tactics[profile.label==='Treino'?'easy':profile.label==='Desafio'?'hard':'normal'],ox=enemy.x,oz=enemy.z;
 if(stun>0||lesson){enemy.evade=null;return false}
 if(!enemy.evade&&active&&!active.hit&&active.kind!=='guard'&&active!==enemy.seenAttack&&active.t/active.dur>=.22&&active.t/active.dur<=.48){
 enemy.seenAttack=active;
 if(!attack&&elapsed>=(enemy.evadeAfter||0)&&random()<(profile.evadeChance??p.chance)){
 const dx=enemy.x-player.x,dz=enemy.z-player.z,len=Math.hypot(dx,dz)||1,ux=-dz/len,uz=dx/len;
 const candidates=[-1,1].map(side=>({side,x:clamp(enemy.x+ux*p.travel*side,-3.3,3.3),z:clamp(enemy.z+uz*p.travel*side,-6.5,6.1)}));
 candidates.sort((a,b)=>Math.hypot(b.x-enemy.x,b.z-enemy.z)-Math.hypot(a.x-enemy.x,a.z-enemy.z));
 const goal=Math.abs(Math.hypot(candidates[0].x-enemy.x,candidates[0].z-enemy.z)-Math.hypot(candidates[1].x-enemy.x,candidates[1].z-enemy.z))<.15?candidates[random()<.5?0:1]:candidates[0];
 if(Math.hypot(goal.x-enemy.x,goal.z-enemy.z)>.65){enemy.evade={...goal,left:.58};enemy.evadeAfter=elapsed+(profile.evadeCD??p.cd);enemy.evadeSide=goal.side;return true}
 }}
 if(enemy.evade){const q=enemy.evade,dx=q.x-enemy.x,dz=q.z-enemy.z,len=Math.hypot(dx,dz),step=Math.min(len,p.speed*dt*(slow?.65:1));q.left-=dt;if(len>.001){enemy.x+=dx/len*step;enemy.z+=dz/len*step}enemy.tx=enemy.x;enemy.tz=enemy.z;enemy.speed=Math.hypot(enemy.x-ox,enemy.z-oz)/Math.max(dt,.001);enemy.mode='dodge';if(q.left<=0||len<.04)enemy.evade=null;return false}
 if(!attack&&(!active||freeMove||profile.flow71&&active.kind!=='super')){const dx=player.x-enemy.x,dz=player.z-enemy.z,len=Math.hypot(dx,dz)||1,side=Math.tanh(3*Math.sin(elapsed*.65));const flank=profile.label==='Treino'?.48:clamp(profile.flank62??.48,.28,.65),radial=clamp((len-profile.range)*.65,-1,1),vx=dx/len*radial-dz/len*side*flank,vz=dz/len*radial+dx/len*side*flank;enemy.x=clamp(enemy.x+vx*profile.move*dt*(slow?.65:1),-3.3,3.3);enemy.z=clamp(enemy.z+vz*profile.move*dt*(slow?.65:1),-6.5,6.1);enemy.tx=enemy.x;enemy.tz=enemy.z;enemy.speed=Math.hypot(enemy.x-ox,enemy.z-oz)/Math.max(dt,.001);enemy.mode=enemy.speed>.1?'run':'idle'}
 else if(!enemy.evade){enemy.speed=0;enemy.mode='idle'}
 return false;
}
export function captureFrame(t,caught){const u=Math.max(0,t),flight=clamp(u/.72,0,1),shakes=[1.05,1.58,2.11];let shake=0;for(const start of shakes){const q=(u-start)/.34;if(q>=0&&q<=1)shake=Math.sin(q*Math.PI*2)*.34*Math.sin(q*Math.PI)}return {flight,shake,absorb:clamp((u-.56)/.36,0,1),flash:u>=.62&&u<1.03?Math.sin(clamp((u-.62)/.41,0,1)*Math.PI):0,reveal:caught===false?clamp((u-2.65)/.35,0,1):0,finish:u>=3.25,success:caught===true&&u>=2.65}}
