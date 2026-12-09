// Standalone vertical slice: simulation is independent of WebGL and input.
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export function newDuel(){return {p:{z:2,hp:100},e:{z:-2,hp:100},energy:100,time:60,phase:'ready',age:0,turn:'player',move:null,wait:2.1,dodge:0,feedback:'',feedbackAge:0,events:[],result:null};}
const skills={strike:{cost:12,duration:1.55,contact:.68,damage:14},blast:{cost:23,duration:1.85,contact:.87,damage:22},enemy:{cost:0,duration:1.72,contact:.97,damage:16}};
function say(s,text){s.feedback=text;s.feedbackAge=.85;}
export function command(s,key){
 if(s.result)return false;
 if(key==='dodge'&&s.phase==='enemy'&&s.age>=.20&&s.age<.97&&s.dodge<=0){s.dodge=.82;say(s,'ESQUIVA');return true;}
 if(s.phase!=='ready'||s.wait<=0)return false;
 if(key==='advance'||key==='retreat'){s.phase='step';s.age=0;s.move={from:s.p.z,to:clamp(s.p.z+(key==='advance'?-1:1)*.7,s.e.z+1.12,3.8)};return true;}
 if(!skills[key]||key==='enemy'||s.energy<skills[key].cost)return false;
 if(key==='strike'&&s.p.z-s.e.z>2.65){say(s,'APROXIMA-TE');return false;}
 s.energy-=skills[key].cost;s.phase='player';s.age=0;s.move={key,from:s.p.z,to:s.e.z+1.03,hit:false};say(s,key==='strike'?'ATAQUE FÍSICO':'CHOQUE DO TROVÃO');return true;
}
export function stepDuel(s,dt){
 s.events=[];if(s.result)return;s.time=Math.max(0,s.time-dt);s.feedbackAge=Math.max(0,s.feedbackAge-dt);s.dodge=Math.max(0,s.dodge-dt);s.age+=dt;if(s.phase!=='enemy')s.wait-=dt;
 if(s.phase==='ready'){s.energy=Math.min(100,s.energy+dt*12);if(s.wait<=0){s.phase='enemy';s.age=0;s.move={key:'enemy',from:s.e.z,to:s.p.z-1.03,hit:false};say(s,'CHARMANDER PREPARA O ATAQUE');}}
 else if(s.phase==='step'){s.p.z=s.move.from+(s.move.to-s.move.from)*smooth(s.age/.45);if(s.age>=.45){s.phase='ready';s.age=0;s.move=null;}}
 else if(s.phase==='player'||s.phase==='enemy'){
 const own=s.phase==='player',a=own?s.p:s.e,b=own?s.e:s.p,m=s.move,k=skills[m.key],t=s.age;
 if(m.key!=='blast'){if(t<k.contact){a.z=m.from+(m.to-m.from)*smooth((t-.24)/(k.contact-.24));}else{a.z=m.to+(m.from-m.to)*smooth((t-k.contact-.22)/(k.duration-k.contact-.22));}}
 if(t>=k.contact&&!m.hit){m.hit=true;const evaded=!own&&s.dodge>0;m.evaded=evaded;if(!evaded){b.hp=Math.max(0,b.hp-k.damage);s.events.push({kind:m.key,target:own?'e':'p',damage:k.damage});say(s,'−'+k.damage+' PV');}else{say(s,'ESQUIVA PERFEITA');s.events.push({kind:'miss',target:'p',damage:0});}}
 if(t>=k.duration){s.phase='ready';s.move=null;s.age=0;if(!own)s.wait=2.2;}
 }
 if(s.p.hp<=0||s.e.hp<=0||s.time<=0){s.result=s.p.hp===s.e.hp?'EMPATE':s.p.hp>s.e.hp?'VITÓRIA':'DERROTA';s.phase='ended';s.age=0;}
}
export function acting(s,side){const own=side==='p',actor=own?s.p:s.e,other=own?s.e:s.p,attacking=own?s.phase==='player':s.phase==='enemy';let mode='idle',u=0;
 if(s.result){mode=actor.hp<other.hp?'faint':actor.hp>other.hp?'win':'idle';}
 else if(own&&s.dodge>0){mode='dodge';u=1-s.dodge/.82;}
 else if(attacking){mode=s.move.key;u=clamp(s.age/skills[s.move.key].duration,0,1);}
 else if((own?s.phase==='enemy':s.phase==='player')&&s.move?.hit&&!s.move.evaded){const hit=skills[s.move.key].contact;if(s.age-hit<.62&&!(own&&s.dodge>0)){mode='hit';u=clamp((s.age-hit)/.62,0,1);}}
 else if(own&&s.phase==='step'){mode='walk';u=clamp(s.age/.45,0,1);}
 return {mode,u,hp:actor.hp/100};}
