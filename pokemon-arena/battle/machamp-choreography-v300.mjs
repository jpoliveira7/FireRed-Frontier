// Individual Machamp choreography. Character-space directions: +Z forward.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const num=(x,d=0)=>Number.isFinite(x)?x:d;
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const pulse=(p,a,b,c)=>p<a||p>c?0:p<b?smooth((p-a)/(b-a)):1-smooth((p-b)/(c-b));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function machampAction(mode,m={}){
 if(mode==='idle'&&num(m.speed)>.18)return 'run';
 if(['attack','wind','strike','rush'].includes(mode)){
  const name=norm(m.attackName);
  if(name.includes('karate'))return 'chop';
  if(name.includes('punho dreno'))return 'uppercut';
  if(name.includes('corpo a corpo'))return 'flurry';
  if(name.includes('dinamico'))return 'hook';
  if(name.includes('investida'))return 'shoulder';
  if(name.includes('pulso inicial'))return 'pulse-start';
  if(name.includes('pulso')||name.includes('vacuo'))return 'vacuum';
  if(name.includes('cruzado'))return 'cross';
  if(name.includes('supremo')||m.kind==='super')return 'ultimate';
  if(m.kind==='shot')return 'quick-wave';
  return m.kind==='rush'?'rush':'jab';
 }
 return ({move:'run',strike:'jab',wind:'jab',defend:'guard',block:'guard',damage:'hit',ko:'faint',victory:'win'})[mode]||mode;
}
export const MACHAMP_FLURRY_HITS=Object.freeze([.36,.47,.58,.69]);
export function machampComboPlan(name,damage){if(machampAction('rush',{attackName:name})!=='flurry'||!Number.isFinite(damage)||damage<4)return null;const n=Math.round(damage),q=Math.floor(n/4);return MACHAMP_FLURRY_HITS.map((at,i)=>({at,damage:q+(i<n%4?1:0)}));}
export function machampFrame(mode,clock={},m={}){
 const action=machampAction(mode,m),p=clamp(num(m.ap)),age=Math.max(0,num(clock.age)),t=num(clock.time),side=num(m.side,1)<0?-1:1,slot=((Math.trunc(num(m.style))%4)+4)%4,lead=slot%2===0?1:-1,phase=num(clock.phase)*Math.PI*2;
 let twist=0,lean=.025,roll=0,lift=0,crouch=0,step=0;
 const arms=Array.from({length:4},(_,i)=>{const s=i%2===0?1:-1,lower=i>=2;return {upper:[s*(lower?.46:.34),lower?-.72:-.48,.46],fore:[-s*.24,lower?.66:.83,.66]}});
 function arm(i,u,f,w=1){arms[i].upper=blend(arms[i].upper,u,w);arms[i].fore=blend(arms[i].fore,f,w)}
 function punch(i,w,cross=0){const s=i%2===0?1:-1;arm(i,[s*.18,-.05,1],[-s*cross,.03,1],w)}
 function wind(i,w){const s=i%2===0?1:-1;arm(i,[s*.65,-.27,-.72],[-s*.12,.81,.62],w)}
 const breathe=Math.sin(t*3)*.035;const forward=clamp(num(m.forward,1),-1,1),lateral=clamp(num(m.side),-1,1);
 for(let i=0;i<4;i++){arms[i].upper[1]+=breathe;arms[i].fore[1]+=breathe;}
 if(action==='jab'||action==='cross'||action==='rush'){
  const prep=pulse(p,0,.24,.46),hit=pulse(p,.25,.54,.88),second=action==='rush'?pulse(p,.52,.70,.96):0;
  wind(slot,prep);punch(slot,hit,action==='cross'?.48:.12);punch((slot+1)%4,second,.15);
  twist=lead*(-.42*prep+.65*hit-.42*second);lean=-.08*prep+.28*hit+.20*second;roll=-lead*.13*hit;step=.13*hit;crouch=.045*prep;
 }else if(action==='chop'||action==='uppercut'||action==='hook'||action==='shoulder'){
  const prep=pulse(p,0,.24,.46),hit=pulse(p,.25,.54,.88),s=lead;
  if(action==='chop'){arm(slot,[s*.6,.72,-.3],[-s*.16,.9,.42],prep);arm(slot,[s*.25,.45,.95],[-s*.48,-.4,.85],hit);lean=.29*hit;twist=-s*.32*prep+s*.56*hit;}
  if(action==='uppercut'){arm(slot,[s*.55,-.9,-.35],[-s*.12,-.45,.75],prep);arm(slot,[s*.12,.72,.68],[-s*.09,.95,.18],hit);crouch=.12*prep;lean=-.18*hit;twist=s*.42*hit;lift=.035*hit;}
  if(action==='hook'){wind(slot,prep);arm(slot,[s*.58,.08,.72],[-s*.92,.12,.45],hit);twist=s*(-.55*prep+.86*hit);roll=-s*.20*hit;lean=.18*hit;}
  if(action==='shoulder'){for(let i=0;i<4;i++){const k=i%2===0?1:-1;arm(i,[k*.35,-.65,-.50],[-k*.25,.70,.42],prep);arm(i,[k*.35,-.55,.50],[-k*.4,.65,.32],hit);}lean=.50*hit;crouch=.10*prep;roll=-s*.17*hit;}
  step=.17*hit;
 }else if(action==='flurry'){
  const prep=pulse(p,0,.18,.32);let total=0;
  for(let i=0;i<4;i++){const j=(slot+i)%4,peak=MACHAMP_FLURRY_HITS[i],w=pulse(p,peak-.11,peak,peak+.13);wind(j,prep);punch(j,w,.24);total+=w;twist+=(j%2===0?1:-1)*.52*w;}
  lean=.36*clamp(total);crouch=.09*prep;step=.16*clamp(total);
 }else if(action==='quick-wave'||action==='pulse-start'){
  const prep=pulse(p,0,.18,.40),cast=pulse(p,.22,.42,.86),s=lead;
  wind(slot,prep);arm(slot,[s*.12,.2,1],[-s*.10,.12,1],cast);if(action==='pulse-start')arm((slot+2)%4,[s*.45,-.08,.90],[-s*.15,.35,.85],cast);
  lean=.17*cast;twist=s*(-.20*prep+.24*cast);
 }else if(action==='vacuum'){
  const draw=pulse(p,0,.22,.42),cast=pulse(p,.24,.42,.90);
  for(let i=0;i<4;i++){const s=i%2===0?1:-1;arm(i,[s*.90,-.18,-.35],[-s*.12,.62,.65],draw);arm(i,[s*(i<2?.36:.75),i<2?.16:-.26,1],[-s*.25,.10,1],cast);}
  lean=-.20*draw+.26*cast;crouch=.09*draw;step=.09*cast;
 }else if(action==='ultimate'){
  const prep=pulse(p,0,.14,.31),finish=pulse(p,.31,.42,.74);let total=0;
  for(let i=0;i<4;i++){const hit=pulse(p,.08+i*.065,.20+i*.065,.36+i*.065);wind(i,prep);punch(i,hit,.24);punch(i,finish,.10);total+=hit;twist+=(i%2===0?1:-1)*.52*hit;}
  lean=-.16*prep+.20*clamp(total)+.28*finish;crouch=.08*prep;step=.16*finish;
 }else if(action==='charge'){
  const w=smooth(age/.25);for(let i=0;i<4;i++){const s=i%2===0?1:-1;arm(i,[s*.76,-.55,.18],[-s*.16,.7,.65],w);}crouch=.12*w;lean=.06*w;
 }else if(action==='guard'){
  const w=smooth(age/.19);for(let i=0;i<4;i++){const s=i%2===0?1:-1;arm(i,[s*.19,i<2?-.22:-.62,.76],[-s*.48,i<2?.85:.72,.30],w);}crouch=.075*w;lean=.14*w;
 }else if(action==='dodge'){
  const w=Math.sin(Math.PI*clamp(num(m.dodgeProgress,age/.45)));roll=-side*.33*w;twist=side*.45*w;lean=.20*w;crouch=.10*w;step=.16*w;
  for(let i=0;i<4;i++){const s=i%2===0?1:-1;arm(i,[s*.62,-.52,.38],[-s*.18,.9,.42],w);}
 }else if(action==='run'){
  const w=clamp(num(clock.move,1));lean=.23*forward*w;twist=(Math.sin(phase)*.16+lateral*.18)*w;roll=(Math.sin(phase)*.07-lateral*.13)*w;crouch=.055*w;
  for(let i=0;i<4;i++){const s=i%2===0?1:-1,k=Math.sin(phase+i*Math.PI*.5)*w;arm(i,[s*(.35+.20*Math.abs(lateral)),-.84,k*.64*forward+.25*Math.abs(lateral)],[-s*.16,.67,.68],w);}
 }else if(action==='hit'){
  const w=Math.sin(Math.PI*clamp(num(m.hitProgress,age/.35)));lean=-.32*w;roll=side*.24*w;twist=-side*.34*w;
  for(let i=0;i<4;i++){const s=i%2===0?1:-1;arm(i,[s*.85,-.37,-.40],[s*.23,-.52,.68],w);}
 }else if(action==='intro'){
  const w=pulse(clamp(age/.95),0,.45,1);for(let i=0;i<4;i++){const s=i%2===0?1:-1;arm(i,[s*.75,.34,-.16],[-s*.3,.9,.42],w);}twist=.24*w;lean=-.11*w;
 }else if(action==='win'){
  const w=smooth(age/.48);for(let i=0;i<4;i++){const s=i%2===0?1:-1;arm(i,[s*.86,i<2?.66:.08,.12],[-s*.40,.94,.18],w);}lean=-.10*w;lift=.025*Math.abs(Math.sin(t*4))*w;
 }else if(action==='faint'){
  const w=smooth(age/.65);lean=.85*w;roll=.48*w;for(let i=0;i<4;i++){const s=i%2===0?1:-1;arm(i,[s*.22,-1,.16],[s*.16,-1,.15],w);}
 }
 const feet=[-1,1].map(s=>{if(action==='run'){const k=phase+(s<0?Math.PI:0),w=clamp(num(clock.move,1));return {x:s*.02+Math.cos(k)*.18*lateral*w,y:Math.max(0,Math.sin(k))*.14*w,z:Math.cos(k)*.22*forward*w,plant:Math.sin(k)<=0};}const evade=action==='dodge'?Math.sin(Math.PI*clamp(num(m.dodgeProgress,age/.45))):0;return {x:s*(.035+crouch*.5)+(s===side?side*step:side*step*.3)*evade,y:s===side?.08*evade:0,z:s*lead*step,plant:!evade||s!==side};});
 for(let i=0;i<4;i++){const a=arms[i];a.grip=['vacuum','pulse-start','quick-wave'].includes(action)?1-.90*pulse(p,.10,.42,.9):action==='chop'?.12:action==='faint'?1-smooth(age/.65):action==='hit'?.8-.45*Math.sin(Math.PI*clamp(num(m.hitProgress,age/.35))):action==='charge'?.45:.92;a.wrist=(i%2===0?1:-1)*(action==='vacuum'?-.18:action==='cross'?.24*pulse(p,.25,.54,.88):.06);}
 const weight=action==='run'?Math.sin(phase)*.045:action==='dodge'?side*step*.35:lead*step*.22;return {action,arms,feet,twist,lean,roll,lift,crouch,weight};
}
