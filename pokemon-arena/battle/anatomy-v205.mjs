// Species-aware procedural animation. Angles are in character space, radians.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),wave=(t,hz=1)=>Math.sin(t*Math.PI*2*hz);
export const groups={quadruped:[1,2,3,19,20,29,30,32,33,37,38,58,59,133],bird:[16,17,18,21,22],winged:[6,12,15],serpent:[23,24,130,147,148],biped:[4,5,7,8,9,25,26,27,28,31,34,36,39,40,44,45,54,61,62,63,64,65,66,67,68,75,76,94],plant:[43],crawler:[46,47,48],hover:[49,74],burrow:[50]};
export function anatomy(id){return Object.keys(groups).find(k=>groups[k].includes(id))||'biped';}
export function skeletalPose(id,mode,v,clock,m={}){
 const family=anatomy(id),t=clock.time||0,age=clock.age||0,moving=clamp(clock.move||0),gait=Math.sin((clock.phase||0)*Math.PI*2),breath=wave(t,.85),side=m.side||1;
 const attack=['attack','rush','wind'].includes(mode),p=clamp(mode==='wind'?(m.enemyWind||0)*.4:m.ap||0),wind=attack?Math.sin(Math.PI*clamp(p/.42))*.7:0,impact=attack?Math.exp(-((p-.48)**2)/.022):0,hit=mode==='hit'?Math.sin(Math.PI*clamp(m.hitProgress||0)):0,guard=mode==='guard'||mode==='charge'?clamp(age/.25):0,faint=mode==='faint'?clamp(age/1.05):0,celebrate=mode==='intro'||mode==='win'?Math.sin(Math.PI*clamp(age/1.1)):0,evade=mode==='dodge'?Math.sin(Math.PI*clamp(m.dodgeProgress||0)):0;
 const bones=[];const add=(name,axis,angle)=>{if(Number.isFinite(angle)&&Math.abs(angle)>.00001)bones.push([name,axis,clamp(angle,-1.25,1.25)])};
 const head=v.headX*.66-.13*impact+.17*hit+.12*guard,tail=v.tail*.75,flap=wave(t,family==='winged'&&id!==6?4.3:2.9);
 add('head','x',head);add('head','y',v.headY*.7);add('head','z',v.headZ*.65);add('neck','x',head*.5);add('neck1','x',head*.35);add('neck2','x',head*.35);add('spine','x',v.spineX*.65);add('spine1','x',v.spineX*.6);add('spine2','y',v.spineY*.5);
 add('jaw','x',-.18*wind-.38*impact-.1*hit);add('lowerjaw','x',-.15*wind-.28*impact);add('lowerbeak','x',-.15*wind-.35*impact);
 for(let k=1;k<=13;k++)add('tail'+k,'y',tail*(.45+.045*k)+wave(t-.055*k,1.15)*.055);add('tail','y',tail);
 for(const [s,sign] of [['l',1],['r',-1]]){
  const step=gait*sign*moving,foot=Math.max(0,step);
  add(s+'ear','z',sign*v.ear*.65);add(s+'ear1','z',sign*v.ear*.65);add(s+'ear2','x',v.ear*.45);
  if(family==='quadruped'){add(s+'shoulder','x',-.18*step);add(s+'arm','x',-.5*step-.17*wind+.22*impact);add(s+'forearm','x',.42*Math.max(0,-step)+.22*guard);add(s+'thigh','x',.48*step+.19*guard-.13*impact);add(s+'leg','x',-.48*foot);add(s+'foot','x',.25*foot);add(s+'hand','x',-.17*Math.max(0,-step));}
  else if(family==='biped'||(family==='winged'&&id===6)){add(s+'shoulder','x',.18*(sign>0?v.armL:v.armR));add(s+'arm','x',(sign>0?v.armL:v.armR)*.72+.1*hit);add(s+'forearm','x',(sign>0?v.elbowL:v.elbowR)*.65);add(s+'thigh','x',.48*step+.15*guard);add(s+'leg','x',-.5*foot);add(s+'foot','x',.25*foot);}
  else if(family==='bird'){add(s+'thigh','x',.45*step);add(s+'leg','x',-.45*foot);add(s+'foot','x',.25*foot);}
  else if(family==='winged'){add(s+'arm','x',-.28*wind+.55*impact+.12*breath);add(s+'forearm','x',.32*impact+.1*breath);}
  if(family==='winged'){const amplitude=(id===6?.18:.55)+(moving+.7*wind+.4*impact)*.35;for(const root of ['feeler1','feelera1','feelerb1','feelerc1','feelerc01'])add(s+root,'z',sign*(flap*amplitude+.18*celebrate));}
  else if(family==='quadruped'){add(s+'feelerc01','x',.3*wind-.45*impact+breath*.06);if(id===37||id===38){for(const k of ['a','b','c','d','e']){add(s+'tail'+k+'1','y',sign*(.09*wave(t+ k.charCodeAt(0)*.2,1.1)+tail*.4));add(s+'tail'+k+'2','z',.08*breath);}}} if(id===68||id===75||id===49){add(s+'shoulder2','x',.18*(sign>0?v.armR:v.armL));add(s+'arm2','x',(sign>0?v.armR:v.armL)*.62-.24*impact);add(s+'forearm2','x',(sign>0?v.elbowR:v.elbowL)*.65);if(id===49){add(s+'arm3','x',.35*wave(t,1.3)+.3*impact);add(s+'forearm3','z',sign*.28*wave(t,1.7));}}
 }
 if(family==='crawler'||family==='plant'){for(const [s,sign] of [['l',1],['r',-1]]){const step=gait*sign*moving;for(let k=1;k<=2;k++){const suffix=k===1?'':'2';add(s+'thigh'+suffix,'x',.38*step*(k===1?1:-1));add(s+'leg'+suffix,'x',-.3*Math.max(0,step)*(k===1?1:-1));add(s+'foot'+suffix,'x',.22*step);}for(const key of ['a','b','c','d','e','f','g','h','i','j','k','l','m','n','o']){add(s+'feeler'+key,'z',sign*.13*wave(t+key.charCodeAt(0)*.09,1.4));add(s+'feeler'+key+'1','z',sign*(.09*breath+.28*impact));}add(s+'arm','x',-.25*wind+.46*impact);add(s+'forearm','x',.35*impact);}}
 if(family==='hover'){for(const [s,sign] of [['l',1],['r',-1]]){add(s+'arm','x',(sign>0?v.armL:v.armR)*.7);add(s+'forearm','x',(sign>0?v.elbowL:v.elbowR)*.7);add(s+'arm','z',sign*(.16*breath+.35*wind));}add('waist','x',v.spineX*.4);}
 if(family==='burrow'){add('spine1','x',.15*breath-.25*wind+.34*impact);add('spine2','z',.14*gait*moving);add('spine3','x',.12*breath+.17*hit);}
 if(family==='plant'||id===44||id===45){for(const key of ['a','b','c','d','e','f']){add('feeler'+key+'1','x',.12*wave(t+key.charCodeAt(0)*.14,1.1)+.22*impact);add('feeler'+key+'2','z',.11*breath);}} if(id===39||id===40){add('waist','x',v.spineX*.7);add('hair1','z',.16*breath);add('hair2','x',.12*breath);}
 if(family==='serpent'){for(let k=1;k<=13;k++){add('tail'+k,'x',wave(t-k*.12,1.1)*(.07+.14*moving)+.05*impact);add('spine'+k,'y',wave(t-k*.14,.8)*(.08+.17*moving));}add('neck','x',-.2*wind+.25*impact);add('spine1','x',-.21*wind+.31*impact);add('spine2','x',-.18*wind+.23*impact);}
 const psychic=id===63||id===64||id===65;if(psychic&&attack){add('larm','z',.28*wind-.2*impact);add('rarm','z',-.28*wind+.2*impact);add('head','x',-.12*wind);}const lift=family==='hover'?.20+.08*breath+.06*impact:family==='winged'&&id!==6?.23+.07*flap+.10*impact:family==='serpent'?.04+.04*breath:family==='bird'?v.lift:Math.max(0,v.lift*.8+.025*Math.abs(gait)*moving);
 const body={lean:v.lean*.8+(family==='quadruped'?.06*wind:0),roll:v.roll*.8+side*.12*evade,lift:faint>0?0:Math.max(0,lift),breath:v.breath};
 return {family,bones,body};
}
