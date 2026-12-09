// Distance-driven gait and continuous secondary motion, in normalized body coordinates.
const PI=Math.PI,TAU=PI*2,clamp=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const finite=(x,d=0)=>Number.isFinite(x)?x:d;
export function createMotionState(){return {time:0,age:0,phase:0,speed:0,mode:'',move:0,turn:0,tail:0,ears:0,wing:0,previous:null};}
export function gaitFoot(phase,stride,amplitude){const p=((phase%1)+1)%1,stance=.61;if(p<stance)return {z:lerp(stride*.5,-stride*.5,p/stance),y:0,plant:true};const u=(p-stance)/(1-stance);return {z:lerp(-stride*.5,stride*.5,smooth(u)),y:Math.sin(u*PI)*amplitude,plant:false};}
export function advanceMotion(s,id,mode,dt,m={}){
 dt=Math.max(0,Math.min(.10,finite(dt)));const speed=Math.max(0,finite(m.speed)),bird=id===16,lowHP=finite(m.hpRatio,1)<.27;
 if(s.mode!==mode||m.reset){s.mode=mode;s.age=0;}s.age+=dt;s.time+=dt;
 const follow=(a,b,k)=>lerp(a,b,1-Math.exp(-dt*k));
 s.speed=follow(s.speed,speed,14);const mobile=mode==='run'||mode==='idle'&&speed>.12||mode==='rush'&&speed>.3; s.move=follow(s.move,mobile?clamp(s.speed/.65):0,12);
 const stride=bird?.46:lerp(.24,.43,clamp(s.speed/3));s.phase=(s.phase+Math.min(3.3,speed/Math.max(.25,stride))*dt)%1;
 const dir=finite(m.forward,1),side=finite(m.side),turn=finite(m.turnRate);s.turn=follow(s.turn,Math.max(-1,Math.min(1,turn*.12+side*.4)),9);
 const t=s.time,gesture=Math.pow(Math.max(0,Math.sin(t*1.65)),6),breathe=Math.sin(t*TAU*(lowHP?1.5:.85)),weight=Math.sin(t*2.7),look=Math.sin(t*1.8)*.13+Math.sin(t*.51)*.10;
 const v={lean:.025+breathe*.035+(lowHP?.13:0),roll:weight*.045,lift:0,breath:breathe*.045,headX:breathe*.055,headY:look*.70,headZ:weight*.09,spineX:breathe*.105,spineY:weight*.09,tail:Math.sin(t*3.1)*.20,ear:Math.sin(t*4.2)*.10,armL:-.45+weight*.30-gesture*.35,armR:-.40-weight*.28+gesture*.20,elbowL:.18+breathe*.05,elbowR:.18-breathe*.05,wing:-1.18+breathe*.11+gesture*.20,wingFold:.9,feet:0,beak:0,footL:null,footR:null,flap:0};
 if(mode==='idle'&&!bird&&speed<.12){const ready=.5+.5*Math.sin(t*2.35);v.lean+=.13;v.armL-=.34+ready*.18;v.armR-=.30+(1-ready)*.18;v.elbowL+=.34;v.elbowR+=.38;v.headX-=.10;v.spineX+=.12;v.tail+=.16*Math.sin(t*2.1);const shift=Math.sin(t*2.35);v.footL={x:.035*shift,z:.045*gesture,y:.055*gesture,plant:gesture<.08};v.footR={x:-.025*shift,z:-.025*gesture,y:0,plant:true};v.roll+=shift*.065;v.headX-=gesture*.12;}if(mode==='idle'&&bird){v.lean+=.09;v.headX+=gesture*.28-.07;v.headY+=.13*Math.sin(t*1.35);v.beak=.13*gesture;v.feet=.06*gesture;v.lift=0;v.wingFold=.95-.16*gesture;}if(m.alert){v.lean+=.07;v.headX-=.09;v.armL-=.19;v.armR-=.19;v.ear+=.12;}
 if(lowHP){v.headX+=.22;v.lean+=.10;v.armL+=.27;v.armR+=.27;v.ear-=.18;v.wing=-1.24+breathe*.12;v.beak=.08+Math.max(0,breathe)*.12;}
 const locomotion=s.move;
 if(locomotion>.001){
  if(bird){const flap=Math.sin(t*TAU*3.1),flying=clamp((s.speed-1.6)/1.8),a=gaitFoot(s.phase,.30,.065),b=gaitFoot(s.phase+.5,.30,.065);v.wing=lerp(v.wing,flap*.95,flying);v.wingFold=lerp(.95,.12+.3*Math.max(0,-flap),flying);v.lift=flying*(.15+.09*flap);v.headX-=.16*locomotion;v.feet=.3*flying;v.lean+=.14*dir*locomotion;v.roll+=side*.20*locomotion;v.flap=flap;v.footL={...a,z:a.z*dir*locomotion*(1-flying),x:a.z*side*locomotion*(1-flying),y:a.y*locomotion*(1-flying)};v.footR={...b,z:b.z*dir*locomotion*(1-flying),x:b.z*side*locomotion*(1-flying),y:b.y*locomotion*(1-flying)};}
  else{const a=gaitFoot(s.phase,stride,.10+.06*clamp(s.speed/4)),b=gaitFoot(s.phase+.5,stride,.10+.06*clamp(s.speed/4));const f=Math.sin(s.phase*TAU),g=Math.cos(s.phase*TAU);v.footL={...a,z:a.z*dir*locomotion,x:a.z*side*locomotion,y:a.y*locomotion};v.footR={...b,z:b.z*dir*locomotion,x:b.z*side*locomotion,y:b.y*locomotion};v.lean+=dir*.18*locomotion;v.roll+=side*.18*locomotion+f*.08*locomotion;v.spineY+=f*.18*locomotion;v.headX-=g*.11*locomotion;v.armL+=f*.85*dir*locomotion;v.armR-=f*.85*dir*locomotion;v.elbowL+=Math.max(0,-f)*.38*locomotion;v.elbowR+=Math.max(0,f)*.38*locomotion;v.lift=.025*Math.abs(g)*locomotion;v.tail+=f*.32*locomotion;v.ear+=g*.14*locomotion;}
 }
 const p=clamp(finite(m.ap)),h=clamp(finite(m.hitProgress)),q=clamp(finite(m.dodgeProgress)),strike=clamp(finite(m.enemyStrike));
 if(mode==='rush'||mode==='attack'||mode==='wind'){
  const u=bird?(mode==='wind'?clamp(finite(m.enemyWind))*.42:.42+strike*.58):p,peak=mode==='rush'?.54:bird?.48:.42;
  const wind=smooth(u/.15)*(1-smooth((u-.17)/Math.max(.05,peak-.17))),impact=Math.exp(-1*((u-peak)/.11)**2),recover=Math.sin(PI*clamp((u-peak)/(1-peak)))*.32;
  v.lean+=-.42*wind+.60*impact+.10*recover;v.spineX+=.27*wind-.38*impact;v.headX+=.24*wind-.46*impact;v.tail+=-.4*wind+.58*impact;v.ear+=.30*wind-.26*impact;v.lift+=.06*impact;
  if(bird){const flap=Math.sin(s.age*TAU*3.0);v.wing=lerp(-1.18,.38+.38*flap,wind);v.wing=lerp(v.wing,-.80,impact);v.wingFold=.95*(1-Math.max(wind,impact))+.10;v.beak=.38*wind+.60*impact;v.feet=.13*(wind+impact);v.lift+=.035*wind+.10*impact;v.headY+=.10*wind;}
  else{const style=finite(m.style)%3,alt=style===1?-1:1,melee=mode==='rush';v.armL+=wind*.50-impact*(melee&&alt<0?.45:1.15);v.armR+=wind*.50-impact*(melee&&alt>0?.45:1.15);v.elbowL+=wind*.50;v.elbowR+=wind*.50;v.roll+=melee?alt*(wind*-.14+impact*.21):0;if(style===2&&melee){v.tail+=impact*.9;v.spineY+=impact*.4;}v.footL={z:.12*impact-.07*wind,x:.025*wind,y:.04*impact,plant:impact<.15};v.footR={z:-.10*impact,x:-.025*wind,y:0,plant:true};v.headZ+=.12*wind;v.armL-=.15*wind;v.armR-=.15*wind;}
 }
 // Electrobola: crouch, gather energy in the forepaws and release forward.
 if(!bird&&mode==='attack'&&m.kind==='shot'){const gather=smooth(p/.24)*(1-smooth((p-.30)/.18)),release=Math.exp(-1*((p-.42)/.10)**2);v.lean=-.18*gather+.36*release;v.roll=.12*gather-.10*release;v.spineX=.31*gather-.29*release;v.headX=.15*gather-.24*release;v.armL=-.35-1.10*gather-.66*release;v.armR=-.35-1.10*gather-.66*release;v.elbowL=.20+.82*gather-.16*release;v.elbowR=.20+.82*gather-.16*release;v.tail=.36*gather-.45*release;v.ear=.28*gather-.18*release;v.lift=.045*release;v.footL={x:.045*gather,z:.06*release,y:0,plant:true};v.footR={x:-.045*gather,z:-.06*release,y:0,plant:true};}
 if(mode==='hit'){v.headY*=.2;const punch=Math.exp(-1*((h-.17)/.20)**2),settle=Math.sin(h*PI)*.2;v.lean-=punch*.76;v.roll+=punch*.45*Math.cos(h*8);v.headX+=punch*.54;v.headZ+=punch*.17;v.armL+=punch*1.05;v.armR+=punch*.92;v.tail-=punch*.65;v.ear-=punch*.70;v.wing=-1.18+punch*1.8+settle;v.wingFold=.95*(1-punch)+.10;v.beak=punch*.45;v.lift+=punch*.10;v.footL={x:.06*punch,z:-.26*punch,y:.12*punch};v.footR={x:-.04*punch,z:.16*punch,y:0,plant:true};}
 if(mode==='dodge'){const k=Math.sin(q*PI);v.roll+=k*.42*(Math.sign(side)||1);v.lean+=.20*k;v.armL-=k*.5;v.armR+=k*.5;v.lift+=.16*k;v.footL={x:.16*k,z:.12*k,y:.08*k};v.footR={x:-.12*k,z:-.06*k,y:0};}
 if(mode==='guard'||mode==='charge'){const k=mode==='guard'?smooth(s.age/.13):.75+.25*breathe;v.lean-=.13*k;v.spineX+=.20*k;v.armL-=.85*k;v.armR-=.85*k;v.elbowL+=.55*k;v.elbowR+=.55*k;v.ear+=.18*k;v.wing+=.55*k;}
 if(mode==='intro'||mode==='win'){const k=Math.sin(Math.min(1,s.age/1.1)*PI);v.lift+=.16*k;v.armL-=.75*k;v.armR-=.75*k;v.wing+=1.8*k;v.wingFold=.95*(1-k)+.10;v.beak=.22*k;v.tail+=.36*k;v.headX-=.22*k;}
 if(mode==='faint'){const k=smooth((s.age-.18)/.86),stagger=Math.sin(Math.PI*clamp(s.age/.45))*(1-k);v.lean=-.20*stagger+.28*k;v.roll=.24*stagger+1.43*k;v.headX=.22*stagger+.42*k;v.armL=.4*k;v.armR=.4*k;v.wing=-1.18+.65*stagger;v.wingFold=.99-.32*stagger;v.beak=.16*stagger;v.headY=0;v.lift=.035*stagger;v.footL=v.footR=null;v.breath*=1-k;}
 s.tail=follow(s.tail,v.tail-s.turn*.28,9);s.ears=follow(s.ears,v.ear,13);v.tail=s.tail;v.ear=s.ears;v.roll+=s.turn*.08;
 return v;
}
