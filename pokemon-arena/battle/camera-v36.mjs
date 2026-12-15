import {exchange715} from './cinematic-v715.mjs?v=715000';
import {ultimateDirection62} from './ultimate-cinema-v62.mjs?v=620003';
import {shotProfile} from './choreography-v6082.mjs';
import {flightHeight} from './trajectory-v427.mjs?v=427000';
import {latestContact,force429} from './impact-v429.mjs?v=429000';
import {height395} from './view-v395.mjs?v=395000';
import {ultimateProfile392} from './ultimate-v392.mjs?v=598000';
import {cameraKick} from './cinematic-impact-v254.mjs?v=2540';
import {norm,sub,cross,dot} from './world-v14.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);},pulse=(u,a,b,c)=>smooth((u-a)/(b-a))*(1-smooth((u-b)/(c-b)));
const actualHeight405=h=>Math.max(.08,Number.isFinite(h)?h:1.4);
const blend=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
export function compactComposition62(ph,eh,d,aspect){
 const ratio=Math.min(ph,eh)/Math.max(.08,ph,eh),small=1-smooth((ratio-.22)/.48),portrait=aspect<.85;
 return {shoulder:small*(portrait?.30:.20)*Math.min(d,4),lift:small*.18*Math.min(1,Math.max(ph,eh)),aim:small*.10*(eh<ph?1:-1)};
}
export function createDirector(){return {camera:null,target:null,axis:null,shot:'',age:0,shake:0};}
export function cameraIntent({reduceMotion=false,player,enemy,playerHeight=1.85,enemyHeight=1.85,playerWidth=1.3,enemyWidth=1.3,active,aspect=1,projectiles=[],fx=[],dodge=0,enemyAttack,enemyEvade=null,sceneShot=null,sequence=null},axis){
 const [ux,uz]=axis,rx=-uz,rz=ux,d=Math.hypot(enemy.x-player.x,enemy.z-player.z),close=clamp((4-d)/3,0,1);
 let shot='battle',radius=3.7+.55*close,side=2.65+.65*close,height=2.65+.35*close,focus=.50,weight=0,phase='';
 const u=active?clamp(active.t/active.dur,0,1):0,hit=reduceMotion||sequence?undefined:latestContact(fx,null,.46);
 if(active?.kind==='super'&&!active.hit){if(!active.launched){shot='super-charge';weight=pulse(u,0,.24,.46);radius-=.35*weight;side+=1.02*weight;height-=.26*weight;focus-=.21*weight;phase='PREPARAÇÃO';}else{shot='super-release';weight=pulse(u,.39,.57,.91);radius+=.20*weight;side+=.70*weight;focus+=.10*weight;phase='ATAQUE SUPREMO';}}
 else if(active?.kind==='bolt'&&!active.launched){shot='bolt-charge';weight=pulse(u,0,.25,.46);side+=.45*weight;radius-=.15*weight;focus-=.07*weight;}
 else if(active?.kind==='shot'&&!active.launched){shot='orb-charge';weight=pulse(u,0,.25,.46);side+=.24*weight;focus-=.04*weight;}
 if(enemyAttack?.phase==='wind'&&!active){shot='rival-charge';weight=pulse(clamp(enemyAttack.t/(enemyAttack.wind||1.30),0,1),0,.65,1.15);focus+=.10*weight;side+=.25*weight;}
 if(dodge>0){shot='dodge';weight=Math.sin(Math.PI*clamp(1-dodge/.52,0,1));side+=.40*weight;radius+=.30*weight;focus-=.08*weight;}
 if(hit){shot='impact';const w=pulse(hit.t,0,.075,.46)*force429(hit),big=hit.kind==='super';focus+=(hit.kind==='enemy'?-.16:.18)*w;radius-=.18*w;side+=(hit.kind==='enemy'?-.32:.39)*w;height-=.13*w;if(big){phase='IMPACTO';height+=.46*w;radius+=.52*w;}}
 if(active?.kind==='super'&&active.signature&&!active.hit){const w=Math.sin(u*Math.PI);const style=active.signature;if(style==='storm'){height+=.65*w;radius+=.4*w;focus+=.09*w}else if(style==='slashes'){side+=.80*w;focus+=.12*w}else if(style==='orbit'){side+=.65*w;height-=.2*w;focus-=.07*w}else if(style==='vortex'){height+=.4*w;side+=.4*w}else if(style==='comet'){radius+=.65*w;height+=.18*w}else if(style==='beam'){side+=.25*w;radius+=.35*w}else if(style==='spiral'){side+=.5*w;height+=.2*w}}
 if(!sequence&&aspect<.85){
  const far=smooth((d-2)/6),strike=active&&['basic','rush','melee','power'].includes(active.kind)?pulse(u,0,.45,1):0;
  if(strike&&!hit){shot=u<.45?'approach':'retreat';const retreat=smooth((u-.56)/.44);radius+=.32*retreat;side+=.16*retreat;}
  radius+=.25-.35*far-.20*strike;
  side=side*(.83-.05*far)+.10*strike;
  height+=.59*far+.10*close-.10*strike;
  focus-=.10+.035*far-.025*close;
  const flight=projectiles.find(p=>!p.dead);
  if(flight&&Number.isFinite(flight.x)&&Number.isFinite(flight.z)){
   const progress=clamp(((flight.x-player.x)*ux+(flight.z-player.z)*uz)/Math.max(d,.01),0,1);
   focus+=.13*progress; height+=.09*Math.sin(Math.PI*progress);
  }
  focus=clamp(focus,.21,.62);
 }
 if(!sequence&&!reduceMotion&&active?.kind==='super'&&!active.hit){
 const prep=pulse(u,0,.25,.46),travel=pulse(u,.40,.55,.83);
 const profile=ultimateProfile392(active.species,active.signature,active.type);side+=(profile.seed-.5)*1.3*prep; height+=.24*(profile.height-1)*prep;radius+=.27*(profile.width-1)*prep;focus=clamp(focus-.13*prep+.11*travel,.18,.64);height-=.23*prep;radius-=.31*travel;side+=.26*travel;focus=clamp(focus+.08*travel,.18,.70);
 }
 if(!sequence&&!reduceMotion&&!hit){
  const rival=enemyAttack?.projectile;
  if(rival&&!rival.dead&&!enemyAttack.hit&&Number.isFinite(rival.x)&&Number.isFinite(rival.z)){
   const progress=clamp(((enemy.x-rival.x)*ux+(enemy.z-rival.z)*uz)/Math.max(d,.01),0,1);
   const arc=Math.sin(Math.PI*progress);
   focus-=.14*arc;side+=.24*arc;height+=.12*arc;
  }
  if(active?.chainStep>0&&['basic','rush'].includes(active.kind)){
   const beat=pulse(u,0,.46,1);
   side+=(active.chainStep%2?-.32:.32)*beat;radius-=.08*active.chainStep*beat;
  }
 }
 const exchange=exchange715({active,enemyAttack,dodge,enemyEvade,fx,reduceMotion,sequence});if(exchange.shot&&!hit&&active?.kind!=='super'){shot=exchange.shot;radius+=exchange.back;height+=exchange.lift;focus=clamp(focus+exchange.focus,.25,.65);}
 let camera=[player.x-ux*radius+rx*side,height,player.z-uz*radius+rz*side],target=[mix(player.x,enemy.x,focus),aspect<.85&&!sequence?Math.max(.34,(height395(playerHeight)+height395(enemyHeight))*.18-.16*smooth((d-2)/6)):.94,mix(player.z,enemy.z,focus)],subjects=[player,enemy];
 if(!sequence||sequence.kind==='start'&&sceneShot?.u>=.74){
  const ph=actualHeight405(playerHeight),eh=actualHeight405(enemyHeight),wide=aspect>.9;
  const back=Math.max(1.0,ph*(wide?1.88:1.42),playerWidth*(wide?.85:1.12))+.12*close;
  const shoulder=Math.min(back*(wide?.60:.32),Math.max(.36,playerWidth*.58+d*.085));
  const lift=Math.max(ph*1.15,eh*.68,.8)+Math.min(d,6)*(wide?.15:.115);
  const aim=Math.min(.60,Math.max(.37,.48+.2*(focus-.5)));
  // Preserve cinematic intent after applying the portrait shoulder composition.
  const scale=Math.min(1.35,Math.max(.42,ph*.64+eh*.18)),portrait=!wide,far=smooth((d-2)/6);
  const neutralRadius=3.7+.55*close+(portrait?.25-.35*far:0);
  const neutralSide=(2.65+.65*close)*(portrait?.83-.05*far:1);
  const neutralHeight=2.65+.35*close+(portrait?.59*far+.10*close:0);
  const dynamic=!reduceMotion&&shot!=='battle';
  const dolly=dynamic?clamp(radius-neutralRadius,-.55,.65)*scale:0;
  const sway=dynamic?clamp(side-neutralSide,-.65,1.15)*scale*.50:0;
  const crane=dynamic?clamp(height-neutralHeight,-.35,.75)*scale*.55:0;
  const aimOffset=dynamic?clamp(focus-(portrait?.40-.035*far+.025*close:.50),-.24,.24)*.40:0;
  const compact=compactComposition62(ph,eh,d,aspect);
  const aim59=clamp(aim+aimOffset+compact.aim,.30,.68),back59=Math.max(.65,back+dolly);
  camera=[player.x-ux*back59+rx*(shoulder+sway+compact.shoulder),Math.max(.55,lift+crane-compact.lift),player.z-uz*back59+rz*(shoulder+sway+compact.shoulder)];
  target=[mix(player.x,enemy.x,aim59),Math.max(.08,ph*(portrait?.24:.41)+eh*.12+crane*.15),mix(player.z,enemy.z,aim59)];
 }
 if(!sequence&&!reduceMotion&&active?.kind==='super'){
  phase=active.hit?'IMPACTO':'SUPREMO';
  const contact=latestContact(fx,false,.55);
  const closeHit=active.hit&&contact?.kind==='super'&&!contact.blocked;
  const [arc,rise,azimuth]=shotProfile(active),style62=ultimateDirection62(active.species,active.signature);
  const flight=projectiles.find(p=>!p.dead&&p.kind==='super'&&Number.isFinite(p.x+p.z));
  if(flight&&!active.hit){
   const h=Math.max(.56,Math.min(2.6,playerHeight*.55+enemyHeight*.45));
   const y=flightHeight(player,enemy,flight,playerHeight,enemyHeight)(0);
   const span=Math.max(.22,aspect)*Math.tan(Math.PI/6.3);
   const range=Math.max(2.6,h*2.35,Math.min(1.25,playerHeight*.58)*1.32/span,.99/span);
   const lead=-Math.min(.36,Math.hypot(flight.x-player.x,flight.z-player.z)*.35);
   target=[flight.x+ux*lead,y,flight.z+uz*lead];
   const lateral=Math.sin(azimuth),along=Math.cos(azimuth);
   camera=[flight.x+range*(rx*lateral-ux*along),y+.32+h*(.31+rise),flight.z+range*(rz*lateral-uz*along)];
   shot='detail-flight';subjects=[];
  }else if(!active.launched&&!active.hit||closeHit){
   const f=closeHit?enemy:player,h=actualHeight405(closeHit?enemyHeight:playerHeight);
   const v=closeHit?smooth(contact.t/.55):smooth(u/.415);
   const reach=Math.max(.55,h*1.72)*(closeHit?1+.36*v:1.26-.26*v);
   const signatureOrbit=style62.orbit*style62.spin*Math.sin(Math.PI*v);
   const angle=(closeHit?-.36+arc*.90*v:.22+arc*1.12*v)+signatureOrbit;
   const lateral=Math.cos(angle)*reach,forward=Math.sin(angle)*reach;
   target=[f.x,h*.51,f.z];
   camera=[f.x+rx*lateral+ux*forward,Math.max(.44,h*((closeHit?.82+(.24+rise)*v:.56+(rise-.18)*v)+style62.lift*Math.sin(Math.PI*v))),f.z+rz*lateral+uz*forward];
   subjects=[f];shot=closeHit?'detail-hit':'detail-charge';
  }
 }
 if(sceneShot&&sequence){shot='sequence-'+sequence.kind+(sequence.kind==='start'?(sceneShot.u<.37?'-player':sceneShot.u<.74?'-rival':'-wide'):'');phase='';if(shot!=='sequence-start-wide'){camera=sceneShot.camera.slice();target=sceneShot.target.slice();if(sequence.kind==='ko'){const v=sub(camera,target),r=Math.hypot(...v);if(r>5.2)camera=target.map((x,i)=>x+v[i]*5.2/r);}}const side=sequence.side?enemy:player;
 if(sequence.kind==='ko'||sequence.kind==='switch')subjects=[side];
 else if(sequence.kind==='result')subjects=[sceneShot.modeE==='win'?enemy:sceneShot.modeP==='win'?player:side];
 else if(sequence.kind==='start'&&sceneShot.u<.74)subjects=[sceneShot.u<.37?player:enemy];
 }
 if(sequence&&subjects.length===1){const f=subjects[0],h=actualHeight405(f===player?playerHeight:enemyHeight),w=f===player?playerWidth:enemyWidth,span=Math.max(h,w*.8,.14),dir=norm(sub(camera,target));target=[f.x,h*.48,f.z];camera=target.map((v,i)=>v+dir[i]*Math.max(.4,span*(sequence.kind==='result'?1.43:sequence.kind==='ko'?1.55:1.65)));}
 return {camera,target,shot,phase,subjects:subjects.map(f=>({...f,height:actualHeight405(f===player?playerHeight:enemyHeight),width:Math.max(.05,f===player?playerWidth:enemyWidth)})),hit};
}
// Fit the actual model envelope, including depth, wings and motion padding.
export function frameSubjects(camera,target,subjects,aspect,sequence=false){
 const back=norm(sub(camera,target)),right=norm(cross([0,1,0],back)),up=cross(back,right);
 const tv=Math.tan(Math.PI/6.3),th=tv*Math.max(.2,aspect),safeX=th*.88,safeY=tv*(sequence?.78:.58);
 let extra=0;
 for(const f of subjects){
  const h=actualHeight405(f.height),w=Math.max(.05,Number.isFinite(f.width)?f.width:1.3);
  const half=w*.51+Math.max(.025,h*.025),pad=Math.max(.035,h*.045);
  for(const x of [-half,half])for(const z of [-half,half])for(const y of [-pad,h+pad]){
   const rel=sub([f.x+x,y,f.z+z],camera),depth=-dot(rel,back);
   extra=Math.max(extra,Math.abs(dot(rel,right))/safeX-depth,Math.abs(dot(rel,up))/(aspect<.85&&!sequence&&dot(rel,up)<0?tv*clamp(.45-.42*(aspect-.46),.30,.45):safeY)-depth,.35-depth);
  }
 }
 return camera.map((v,i)=>v+back[i]*Math.max(0,extra));
}
export function directCamera(d,frame,dt){dt=clamp(dt,0,.1);const dx=frame.enemy.x-frame.player.x,dz=frame.enemy.z-frame.player.z,len=Math.hypot(dx,dz);const next=len>(d.axis?.18:.001)?[dx/len,dz/len]:d.axis||[0,-1];
 if(!d.axis)d.axis=next;else{const old=Math.atan2(d.axis[0],d.axis[1]),a=Math.atan2(next[0],next[1]),delta=Math.atan2(Math.sin(a-old),Math.cos(a-old)),step=clamp(delta*(1-Math.exp(-dt*12)),-dt*2.6,dt*2.6);d.axis=[Math.sin(old+step),Math.cos(old+step)];}
 const intent=cameraIntent(frame.reduceMotion&&!frame.sequence?{...frame,active:null,enemyAttack:null,projectiles:[],dodge:0,enemyEvade:null}:frame,d.axis),leavingWide=d.shot==='sequence-start-wide'&&intent.shot==='battle',cut=d.shot!==intent.shot&&!leavingWide&&(d.shot.startsWith('detail-')||intent.shot.startsWith('detail-')||d.shot.startsWith('sequence-')||intent.shot.startsWith('sequence-'));if(d.shot!==intent.shot){d.shot=intent.shot;d.age=0;}d.age+=dt;
 const travel=intent.shot==='detail-flight';
 if(!d.camera||travel||cut&&(frame.sequence||frame.reduceMotion||intent.shot.startsWith('detail-')||d.lastDetail608)){
  d.fit48=undefined; d.camera=intent.camera.slice();d.target=intent.target.slice();d.shake=0;}
 else{const k=1-Math.exp(-dt*(frame.sequence?5.8:frame.reduceMotion?4.5:intent.shot==="approach"?8.2:intent.shot==="retreat"?6.2:intent.shot.startsWith('detail-')?6.8:intent.shot==="impact"?6.5:intent.shot==='exchange715'||intent.shot==='clash715'?8:5.5));const old=sub(d.camera,d.target),want=sub(intent.camera,intent.target);
 const oldAngle=Math.atan2(old[0],old[2]),newAngle=Math.atan2(want[0],want[2]),delta=Math.atan2(Math.sin(newAngle-oldAngle),Math.cos(newAngle-oldAngle));
 const angle=oldAngle+clamp(delta*k,-dt*2.7,dt*2.7),radius=mix(Math.max(.35,Math.hypot(old[0],old[2])),Math.max(.35,Math.hypot(want[0],want[2])),k);
 d.target=blend(d.target,intent.target,1-Math.exp(-dt*(frame.sequence?5.8:6.5)));d.camera=[d.target[0]+Math.sin(angle)*radius,d.target[1]+mix(old[1],want[1],k),d.target[2]+Math.cos(angle)*radius];}
 // If an introductory cut crosses the arena, never let the camera pass through the subject.
 d.lastDetail608=intent.shot.startsWith("detail-");
 const delta=sub(d.camera,d.target),dist=Math.hypot(...delta);if(dist<.35){const back=norm(sub(intent.camera,intent.target));d.camera=d.target.map((v,i)=>v+back[i]*.35);}
 const camera=frameSubjects(d.camera,d.target,intent.subjects,frame.aspect,!!frame.sequence),hit=intent.hit;
 const need=Math.hypot(...sub(camera,d.target));
 if(!Number.isFinite(d.fit48)||frame.sequence)d.fit48=need;
 else d.fit48=Math.max(need,need+(d.fit48-need)*Math.exp(-dt*4.8));
 if(need>.001&&d.fit48>need)for(let i=0;i<3;i++)camera[i]=d.target[i]+(camera[i]-d.target[i])*d.fit48/need;
 // No oscillatory camera displacement for ordinary hits; cinematic supers retain a restrained kick.
 const kick=hit?.kind==='super'&&hit.t<.24&&!frame.sequence&&!frame.reduceMotion?cameraKick(hit.t,hit.kind)*.018*force429(hit)*clamp(Math.max(frame.playerHeight||1,frame.enemyHeight||1)*.65,.15,1):0;d.shake=frame.reduceMotion||frame.sequence||hit?.kind!=='super'?0:mix(d.shake||0,kick,1-Math.exp(-dt*18));if(Math.abs(d.shake)>.001){const right=norm(cross([0,1,0],norm(sub(camera,d.target))));camera[0]+=right[0]*d.shake;camera[2]+=right[2]*d.shake;}
 return {camera:hit&&!frame.sequence?frameSubjects(camera,d.target,intent.subjects,frame.aspect,false):camera,target:d.target.slice(),phase:intent.phase,shot:intent.shot,cut};
}
