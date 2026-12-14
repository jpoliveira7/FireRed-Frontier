const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
export function sequence(kind,side=0){return {kind,side,t:0,duration:kind==='start'?2.6:kind==='ko'?2.1:kind==='result'?2.65: .72};}
export function advanceSequence(q,dt){q.t=Math.min(q.duration,q.t+Math.max(0,dt));return q.t>=q.duration;}
export function presentation(q,player,enemy,result=0,aspect=.46,reduced=false){const u=clamp(q.t/q.duration),p=q.side?enemy:player,other=q.side?player:enemy,dx=other.x-p.x,dz=other.z-p.z,len=Math.hypot(dx,dz)||1,ux=dx/len,uz=dz/len;let camera,target,title,sub,modeP='idle',modeE='idle';
 const close=(f,other,r=3.5)=>{const dx=other.x-f.x,dz=other.z-f.z,n=Math.hypot(dx,dz)||1;return [f.x+dz/n*r*.72+dx/n*r*.68,1.8,f.z-dx/n*r*.72+dz/n*r*.68];};
 if(q.kind==='start'){const side=u<.37?0:u<.74?1:2,f=side===1?enemy:player,o=side===1?player:enemy;camera=side===2?[(player.x+enemy.x)/2+1.6,3.8,Math.max(player.z,enemy.z)+7]:close(f,o,3.65-.48*ease((u% .37)/.37));target=side===2?[(player.x+enemy.x)/2,1,(player.z+enemy.z)/2]:[f.x,.86,f.z];title=side===2?'COMBATE!':side===0?'A TUA EQUIPA':'EQUIPA RIVAL';sub=side===2?'3 CONTRA 3':'VIRIDIAN ARENA';}
 else if(q.kind==='ko'){camera=close(p,other,Math.max(4.2,2.1/(Math.tan(Math.PI/6.3)*Math.max(.25,aspect))));target=[p.x,.73,p.z];title='K.O.';sub='POKÉMON FORA DE COMBATE';if(q.side)modeE='faint';else modeP='faint';}
 else if(q.kind==='result'){const f=result<0?enemy:player,o=result<0?player:enemy;camera=close(f,o,3.95-.85*ease(u));camera[1]+= .35*ease(u);target=[f.x,.9,f.z];title=result>0?'VITÓRIA':result<0?'DERROTA':'EMPATE';sub='FIM DO COMBATE';if(result>0)modeP='win';if(result<0)modeE='win';}
 else{camera=close(p,other,3.65);target=[p.x,.85,p.z];title='ENTRADA';sub='NOVO POKÉMON';if(q.side)modeE='intro';else modeP='intro';}
 if(q.kind==='start'&&u<.74||q.kind==='result'&&result!==0||q.kind==='switch'){
  const opening=q.kind==='start',win=q.kind==='result';
  const right=opening?u>=.37:win?result<0:q.side===1;
  const f=right?enemy:player,o=right?player:enemy,t=opening?(u-(right?.37:0))/.37:u;
  const turn=Math.atan2(o.z-f.z,o.x-f.x)+(right?1:-1)*(reduced?.65:win?1.06-.89*ease(t):.91-.58*ease(t));
  const lift=reduced?.22:win?-.10+.44*ease(t):.46-.36*ease(t);
  target=[f.x,.86,f.z];camera=[f.x+3*Math.cos(turn),.86+lift*3,f.z+3*Math.sin(turn)];
  if(opening){if(right)modeE='intro';else modeP='intro';}
 }
 return {camera,target,title,sub,modeP,modeE,u};}
export function battleSummary(teams,stats,remaining,result){return {result,seconds:Math.max(0,Math.floor(90-remaining)),survivors:teams.map(team=>team.filter(p=>p.hp>0).length),knockouts:teams[1].filter(p=>p.hp<=0).length,damage:stats.damage,received:stats.received,hits:stats.hits,bestCombo:stats.bestCombo,switches:stats.switches,xp:result>0?100+teams[1].filter(p=>p.hp<=0).length*25:result===0?55:30,credits:result>0?150:result===0?65:35};}
