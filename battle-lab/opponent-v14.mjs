const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function advanceOpponent({player,enemy,enemyAttack,nextEnemy,elapsed,eHP,pHP,active,charge,dodge,guard,superCharge,hitStop,fx},dt,{notice,cue,beep,damage}){const oldEX=enemy.x,oldEZ=enemy.z;let dx=player.x-enemy.x,dz=player.z-enemy.z,dist=Math.hypot(dx,dz)||.001,ux=dx/dist,uz=dz/dist;
function moveEnemy(distance,side,speed){let goalX=clamp(player.x-ux*distance+uz*side,-3.3,3.3),goalZ=clamp(player.z-uz*distance-ux*side,-6.5,6.1);goalZ=Math.min(goalZ,player.z-Math.min(1.6,distance*.85));enemy.tx=goalX;enemy.tz=Math.max(-6.5,goalZ);let vx=enemy.tx-enemy.x,vz=enemy.tz-enemy.z,len=Math.hypot(vx,vz);if(len>.001){let step=Math.min(len,speed*dt);enemy.x+=vx/len*step;enemy.z+=vz/len*step;}}
if(!enemyAttack&&elapsed>=nextEnemy&&eHP>0&&(!active||active.hit)){enemyAttack={phase:'approach',t:0,x:player.x,z:player.z};}
if(enemyAttack){let a=enemyAttack;a.t+=dt;
 if(a.phase==='approach'){moveEnemy(2.7,.15,4.0);if(dist<3.05||a.t>1.3){a.phase='wind';a.t=0;a.x=player.x;a.z=player.z;notice('ATAQUE INIMIGO · ESQUIVA!','warn',.9);cue('!');beep(190,.16,'square',.035)}}
 else if(a.phase==='wind'&&a.t>=.78){a.phase='strike';a.t=0;}
 else if(a.phase==='strike'){moveEnemy(.95,0,7.5);if(a.t>=.28&&!a.hit){a.hit=true;const moved=Math.hypot(player.x-a.x,player.z-a.z),range=Math.hypot(player.x-enemy.x,player.z-enemy.z);let actual=false;if(dodge>0||moved>1.25||range>1.75){notice('ESQUIVA PERFEITA','good');cue('PERFEITA');superCharge=clamp(superCharge+25,0,100)}else if(guard>0){notice('DEFESA PERFEITA','good');cue('BLOQUEADO');superCharge=clamp(superCharge+22,0,100)}else{actual=true;pHP=Math.max(0,pHP-18);hitStop=Math.max(hitStop,.07);damage(18,'player');notice('GOLPE RECEBIDO','warn');beep(80,.2,'triangle',.09)}fx.push({kind:actual?'enemy':'miss',x:actual?player.x:a.x,z:actual?player.z:a.z,t:0,dur:.48,actual});}if(a.t>.43){a.phase='retreat';a.t=0;}}
 else if(a.phase==='retreat'){moveEnemy(5.5,Math.sin(elapsed*1.1)*.8,3.6);if(a.t>1.05||dist>5.3){enemyAttack=null;nextEnemy=elapsed+1.25+Math.random()*.65;}}
}else if(!active){const desired=charge?3.2:4.7+Math.sin(elapsed*.9)*.95;moveEnemy(desired,Math.sin(elapsed*.85)*.85,charge?2.8:1.75);}
enemy.speed=Math.hypot(enemy.x-oldEX,enemy.z-oldEZ)/Math.max(dt,.001);enemy.mode=enemyAttack?.phase==='strike'?'attack':enemy.speed>.16?'run':'idle';
let sep=Math.hypot(player.x-enemy.x,player.z-enemy.z),minSep=(active&&['basic','rush'].includes(active.kind)||enemyAttack?.phase==='strike')?.79:1.55;if(sep<minSep){let vx=player.x-enemy.x,vz=player.z-enemy.z;if(sep<.001){vx=0;vz=1;sep=1}enemy.x=clamp(player.x-vx/sep*minSep,-3.3,3.3);enemy.z=clamp(player.z-vz/sep*minSep,-6.5,6.1);}

return {enemyAttack,nextEnemy,pHP,superCharge,hitStop};}
