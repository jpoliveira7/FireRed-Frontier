import {sampleUltimate62} from './ultimate-cinema-v62.mjs?v=620003';
import {moveVisualProfile} from './moves-v407.mjs?v=596000';
import {cinematic43} from './cinematic-v430.mjs?v=600000';
import {contactFan,force429} from './impact-v429.mjs?v=429000';
import {hasTrail} from './cinematic-strikes-v4258.mjs?v=428000';
import {flightHeight} from './trajectory-v427.mjs?v=427000';
import {projectileVFX} from './signature-vfx-v272.mjs?v=2740';
import {accentEffects} from './cinematic-v270.mjs';
import {cinematicImpact} from './cinematic-impact-v254.mjs?v=2540';
// Individual attack choreography. Rendering data only; damage stays in the simulation.
const PI=Math.PI,TAU=PI*2,clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,hash=x=>{const n=Math.sin(x*127.1+311.7)*43758.5453;return n-Math.floor(n);};
const palettes={electric:[0xffb52b,0xfff8b5,0xffdf53],flying:[0x74d9fa,0xe4faff,0xacebff],fire:[0xff4b19,0xffe6a1,0xffa53d],water:[0x259cfa,0xc3f7ff,0x65d4ff],grass:[0x55c94f,0xe5ffc2,0xb3ed58],dark:[0x9963e4,0xe9c9ff,0x5c56b8],normal:[0xe7d2af,0xfff6dd,0xc4e4f6]};
export function attackStyle(type,kind,id){return kind==='guard'?'shield':kind==='basic'||kind==='rush'?'melee':type==='electric'?(kind==='super'?'thunderstorm':kind==='bolt'?'lightning':'electroball'):type==='flying'?(kind==='super'?'cyclone':kind==='shot'?'airblade':'gust'):type==='fire'?(kind==='super'?'fireburst':kind==='bolt'?'ember':'flamestream'):type==='water'?(kind==='super'?'hydrocannon':'waterjet'):type==='grass'?(kind==='super'?'solar':'leaf'):type==='dark'?'darkpulse':'pulse';}
export function attackPhase(a){return !a?'idle':a.hit?'recovery':a.launched?'travel':'charge';}
export function contact48(fx,low,quiet,playerType,enemyType,playerHeight,enemyHeight,pal,sprites,lines,rings){
 if(quiet)return;
 for(let k=fx.length-1;k>=0;k--){
  const f=fx[k];
  if((!f.actual&&!f.blocked)||!(f.t>=0&&f.t<.34)||!Number.isFinite(f.x)||!Number.isFinite(f.z))continue;
  const defendingPlayer=f.defender==='player'||f.kind==='enemy',type=f.type||(defendingPlayer?enemyType:playerType),c=pal(type),u=f.t/.34,a=(1-u)**2,n=low?3:7,h=Math.max(.15,(defendingPlayer?playerHeight:enemyHeight)*.48),r=Math.min(1.4,Math.max(.38,h))*(f.kind==='super'?1.25:1);
  if(f.blocked){
   if(u<.75)rings.unshift({x:f.x,y:.055,z:f.z,r:r*(.35+.68*u),alpha:.46*(1-u/.75)**2,color:0x74cfff});
   for(let i=0;i<(low?3:6);i++){const q=i*TAU/(low?3:6),dx=Math.cos(q)*r,dz=Math.sin(q)*r;lines.unshift({a:[f.x+dx*.38,h,f.z+dz*.38],b:[f.x+dx*(.4+u*.48),h+.12*u,f.z+dz*(.4+u*.48)],color:0x93dfff,alpha:a*.65});}
   break;
  }
  if(u<.8)rings.unshift({x:f.x,y:.045,z:f.z,r:r*(.16+1.18*Math.sqrt(u)),alpha:.42*(1-u/.8)**2,color:c[2]});
  for(let i=0;i<n;i++){
   const theta=i*2.39996,dx=Math.cos(theta)*r,dz=Math.sin(theta)*r,b=.12+u*(.65+i%3*.15),x=f.x+dx*b,z=f.z+dz*b;
   const y=Math.max(.05,h+r*(type==='fire'?u*(.9+i%3*.26):type==='water'?u*(1.9-2.7*u):type==='grass'?Math.sin(u*3.14)*.45:(i%3-1)*u*.42));
   if(type==='electric'){
    const mid=[(x+f.x)/2-dz*.11,y+r*.13,(z+f.z)/2+dx*.11];
    lines.unshift({a:[f.x,h,f.z],b:mid,color:c[2],alpha:a*.7},{a:mid,b:[x,y,z],color:c[1],alpha:a*.85});
    }else if(['ice','rock','ground','steel'].includes(type)){
    const fall=Math.max(.06,h+r*(u*.72-u*u*1.1));
    lines.unshift({a:[x,fall,z],b:[x-dx*.16,fall+.16*r*(1-u),z-dz*.16],color:c[i%3],alpha:a*.82});
    sprites.unshift({x,y:fall,z,size:.085*r*(1-u*.5),color:c[i%3],alpha:a*.68});
   }else if(type==='psychic'||type==='dark'||type==='ghost'||type==='dragon'){
    const t=theta+u*3.6;
    lines.unshift({a:[f.x+Math.cos(t)*r*b,y,f.z+Math.sin(t)*r*b],b:[f.x+Math.cos(t+.48)*r*b,y+.07,f.z+Math.sin(t+.48)*r*b],color:c[i%3],alpha:a*.75});
   }else sprites.unshift({x,y,z,size:(type==='fire'?.21:.12)*r*(1-u*.6),color:c[i%3],alpha:a*.7});
  }
  break
 }
}

export function sampleEffects({time=0,active=null,player,enemy,projectiles=[],fx=[],charge=false,guard=false,dodge=0,evadeStart597=null,enemyAttack=null,playerType='electric',enemyType='flying',awakeP=false,awakeE=false,playerHeight=1.4,enemyHeight=1.4,energy=0,sequence=null,result=0,reduceMotion=false},low=false){
 const sprites=[],lines=[],rings=[],lights=[];
 const emit=(x,y,z,size,color,alpha)=>{if(alpha>.005&&size>0)sprites.push({x,y,z,size,color,alpha:clamp(alpha)});};
 const line=(a,b,color,alpha)=>{if(alpha>.005)lines.push({a,b,color,alpha:clamp(alpha)});};
 const ring=(x,y,z,r,color,alpha)=>{if(alpha>.005&&r>0)rings.push({x,y,z,r,color,alpha:clamp(alpha)});};
 const light=(x,y,z,color,intensity)=>lights.push({x,y,z,color,intensity});
 const extraPalettes={"ice":[10479103,15334143,10479103],"rock":[12094295,14992538,12094295],"ground":[11499591,15907955,11499591],"fighting":[15303766,16766885,15303766],"psychic":[15497692,16234495,15497692],"ghost":[9724889,13022463,9724889],"steel":[9350344,15070463,9350344],"dragon":[6645224,16757357,6645224],"poison":[11098831,14917865,11098831],"bug":[10402627,14871947,10402627],"fairy":[15962572,16767470,15962572]};const pal=t=>palettes[t]||extraPalettes[t]||palettes.normal;
 const dx=enemy.x-player.x,dz=enemy.z-player.z,len=Math.hypot(dx,dz)||1,ux=dx/len,uz=dz/len,sx=-uz,sz=ux;
 function arc(a,b,seed,spread,c,alpha=1){let prev=a;const count=low?5:9;for(let i=1;i<=count;i++){const u=i/count,k=Math.sin(u*PI)*spread,h=seed+i*3.1+Math.floor(time*24)*.67,pt=[mix(a[0],b[0],u)+(hash(h)-.5)*k,mix(a[1],b[1],u)+(hash(h+1)-.5)*k,mix(a[2],b[2],u)+(hash(h+2)-.5)*k];line(prev,pt,c[0],alpha);line(prev,pt,c[1],alpha*.48);prev=pt;}}
 function circle(x,y,z,r,sx,sz,c,alpha,segments=16){for(let j=0;j<segments;j++){const a=j*TAU/segments,b=(j+1)*TAU/segments;const pt=q=>[x+sx*Math.cos(q)*r,y+Math.sin(q)*r,z+sz*Math.cos(q)*r];line(pt(a),pt(b),c,alpha);}}

 // Render one named move across preparation, travel and confirmed contact.
 function namedMove(a,phase,origin,target,height,targetHeight,progress,shot=null){
  if(!a?.name||!origin||!target)return false;
  const {family,variant,spin}=moveVisualProfile(a),c=pal(a.type||playerType),u=clamp(progress),amp=phase==='impact'?(1-u)**1.5:phase==='prepare'?Math.sin(u*PI*.5):1;
  if(amp<.015)return true;
  const H=Math.max(.15,Math.min(6,height||1.4)),TH=Math.max(.15,Math.min(6,targetHeight||1.4)),r=Math.max(.25,Math.min(1.25,H*.55))*(.82+.36*variant),big=a.kind==='super'?1.5:1,N=low||reduceMotion?5:10,theta=(reduceMotion?0:time)*spin*(4+variant*3);
  const vx=target.x-origin.x,vz=target.z-origin.z,len=Math.hypot(vx,vz)||1,ux=vx/len,uz=vz/len,sx=-uz,sz=ux;
  const o=phase==='impact'?target:shot||origin,cy=phase==='impact'?TH*.50:shot?flightHeight(origin,target,shot,H,TH)(0):H*.53;
  const P=(d=0,w=0,h=0)=>[o.x+ux*d*r+sx*w*r,Math.max(.055,cy+h*r),o.z+uz*d*r+sz*w*r];
  const S=(p,size=.14,col=c[0],alpha=.85)=>emit(...p,size*r*big,col,amp*alpha);
  const L=(a,b,col=c[1],alpha=.8)=>line(a,b,col,amp*alpha);
  const loop=(d,rad,y=0)=>{for(let j=0;j<N;j++){const q=j*TAU/N,qq=(j+1)*TAU/N;L(P(d,rad*Math.cos(q),y+rad*Math.sin(q)),P(d,rad*Math.cos(qq),y+rad*Math.sin(qq)),c[j%3]);}};
  const radial=(rad,y=0)=>ring(o.x,Math.max(.06,cy+y*r),o.z,rad*r,c[0],amp*.72);
  if(!reduceMotion&&family==='bite'){
   const snap=phase==='impact',spread=snap?.08+.72*(1-clamp(u/.32))**2:.32+.38*u;
   const size=snap?Math.max(.23,Math.min(1.35,TH*.57)):r;
   const tooth=(w,h)=>[o.x+sx*w*size,Math.max(.035,cy+h*size),o.z+sz*w*size];
   const teeth=low?3:5;
   for(const side of [-1,1])for(let i=0;i<teeth;i++){
    const w=1.6*((i+.5)/teeth-.5),h=side*(spread+.26-.24*w*w),edge=.76/teeth;
    const tip=tooth(w,h-side*(i===0||i===teeth-1?.38:.23));
    L(tooth(w-edge,h),tip,0xfff5ec);L(tip,tooth(w+edge,h),0xc69efa);
    if(snap&&u>.20)S(tip,.13,0xffde97);
   }
   return true;
  }
  if(!reduceMotion&&family==='dash'&&phase==='impact'){
   for(const side of [-1,1])for(let j=0;j<3;j++){
    const w=side*(.14+.24*j+.56*u);
    L(P(-.85+u,w,-.22+j*.21),P(.42+u,w*1.35,.04+j*.21),j===1?0xffffff:0x7afff3);
   }
   radial(.24+1.25*u,-cy/r+.06);return true;
  }
  if(!reduceMotion&&family==='slash'&&phase==='impact'){
   for(let j=0;j<3;j++)for(let i=0;i<(low?3:6);i++){
    const pt=v=>P(-.12+.32*Math.sin(v*PI),spin*(v-.5)*1.75,(v-.5)*1.1+(j-1)*.26+.18*u);
    L(pt(i/(low?3:6)),pt((i+1)/(low?3:6)),j===1?0xfff6d2:c[1]);
   }
   return true;
  }
  if(family==='shield'){radial(.9,-.35);loop(.25,.68);return true;}
  if(phase==='prepare'){
   if(['dash','firedash','strike','bite'].includes(family)){for(let j=0;j<N;j++){const w=(j/(N-1)-.5)*1.25;L(P(-.9,w,-.24),P(-.12,w*.55,-.05),c[j%3],.65);if(family==='firedash')S(P(-.45,w,.10),.18,c[j%3]);}}
   else if(['pulse','wave','orbit'].includes(family)){loop(.35,.25+.42*u);loop(.55,.14+.32*u);}
   else if(family==='slash'){for(let j=0;j<3;j++)L(P(.1,-.60,j*.23-.3),P(.55,.60,j*.23+.25),c[j%3]);}
   else if(family==='lightning'){for(let j=0;j<N;j++){const q=j*TAU/N+theta;L(P(.05,Math.cos(q)*.8,Math.sin(q)*.8),P(.48,Math.cos(q+.7)*.15,Math.sin(q+.7)*.15),c[j%3]);}}
   else{for(let j=0;j<N;j++){const q=j*TAU/N+theta,rad=(1-u)*.55+.10;S(P(.45,Math.cos(q)*rad,Math.sin(q)*rad),family==='ember'?.095:.15,c[j%3]);}S(P(.45),family==='beam'?.22:.16,c[1]);}
   return true;
  }
  if(phase==='impact'){
   const k=.2+u*(1.15+.35*variant);
   if(['dash','strike','bite','firedash'].includes(family)){for(let j=0;j<N;j++){const q=(j/(N-1)-.5)*1.4;L(P(-.15,q*k,-.20),P(k*.6,q*k*1.35,family==='bite'?(j%2?.45:-.45):.18),c[j%3]);if(family==='firedash')S(P(.1,q*k,.3+u*.5),.20,c[j%3]);}radial(k,-cy/r+.06);}
   else if(['pulse','wave','burst'].includes(family)){radial(k,-cy/r+.07);loop(0,k*.7);if(family==='burst')radial(k*.60,-.1);}
   else if(family==='slash'){for(let j=0;j<3;j++)L(P(-.3,-k,j*.20-.3),P(.3,k,j*.20+.42),c[j%3]);}
   else if(family==='lightning'){for(let j=0;j<N;j++){const q=j*TAU/N;L(P(),P(Math.cos(q)*k,Math.sin(q)*k,.35+u),c[j%3]);}}
   else{for(let j=0;j<N;j++){const q=j*TAU/N+theta*.15;S(P(Math.cos(q)*k,Math.sin(q)*k,(family==='ember'||family==='stream')?.25+u*.7:Math.sin(q*2)*.5),family==='ember'?.11:family==='stream'?.22:.16,c[j%3]);}if(family==='beam')loop(0,k*.55);}
   light(o.x,cy,o.z,c[0],amp*(a.kind==='super'?5:2.5));return true;
  }
  if(family==='ember'){for(let j=0;j<N;j++){const f=j/N,q=j*2.399+theta;S(P(-f*1.15,Math.sin(q)*f*.28,Math.cos(q)*f*.25),.17*(1-f*.65),c[j%3]);}S(P(),.23,c[1]);}
  else if(family==='stream'||family==='beam'){const length=family==='stream'?1.85:2.4;for(let j=0;j<N;j++){const f=j/N,q=j*2.4+theta,w=(family==='stream'?.30:.12)*Math.sin(q),pt=P(-f*length,w,Math.cos(q)*Math.abs(w));L(pt,P(-Math.max(0,f-.15)*length,w*.55,.06),c[j%3]);S(pt,family==='stream'?.21*(1-f*.6):.09,c[j%3]);}L(P(-length),P(),c[1],.95);}
  else if(['pulse','wave','burst'].includes(family)){for(let j=0;j<3;j++)loop(-j*.42,.23+j*.15);if(family==='burst')S(P(),.35,c[1]);}
  else if(['dash','firedash','strike','bite'].includes(family)){for(let j=0;j<N;j++){const f=j/N,w=(f-.5)*1.2;L(P(-1.25,w,-.15),P(-.05,w*.45,.12),c[j%3]);if(family==='firedash')S(P(-f*1.5,w*.55,.2+f*.42),.22*(1-f*.4),c[j%3]);}if(family==='bite'){L(P(.2,-.4,.4),P(.65,0,.02));L(P(.2,.4,-.3),P(.65,0,.02));}}
  else if(family==='slash'){for(let j=0;j<3;j++)L(P(-.35,-.65,j*.18-.25),P(.24,.65,j*.18+.30),c[j%3]);}
  else if(family==='lightning'){let prev=P();for(let j=1;j<=N;j++){const f=j/N,pt=P(-f*1.55,Math.sin(j*7.9+theta)*.35,Math.cos(j*4.8+theta)*.27);L(prev,pt,c[j%3]);prev=pt;}S(P(),.20,c[1]);}
  else if(family==='crystal'||family==='leaves'){for(let j=0;j<N;j++){const f=j/N,q=j*2.399+theta,pt=P(-f,Math.cos(q)*.28,Math.sin(q)*.28);L(pt,P(-f-.17,Math.cos(q+.8)*.35,Math.sin(q+.8)*.35),c[j%3]);S(pt,.095,c[j%3]);}}
  else{loop(0,.27);for(let j=0;j<N;j++){const q=j*TAU/N+theta;S(P(-.25,Math.cos(q)*.30,Math.sin(q)*.30),.11,c[j%3]);}S(P(),.24,c[1]);}
  return true;
 }

 function prepare(f,dx,dz,type,style,u){const c=pal(type),p=clamp(u),a=Math.sin(p*PI*.5),x=f.x+dx*.38,z=f.z+dz*.38,y=.72;
  if(style==='electroball'||style==='pulse'||style==='darkpulse'){const r=.10+.40*a;emit(x,y,z,r*1.6,c[0],a*.85);emit(x,y,z,r*.72,c[1],a);circle(x,y,z,r,-dz,dx,c[2],a,low?10:20);for(let i=0;i<8;i++){const q=i*TAU/8+time*5,rad=r+.6*(1-p);emit(x-dz*Math.cos(q)*rad,y+Math.sin(q)*rad,z+dx*Math.cos(q)*rad,.09,c[1],a*.8);}}
  else if(style==='lightning'||style==='thunderstorm'){const big=style==='thunderstorm',r=(big?1.05:.65)*a;for(let i=0;i<(low?4:8);i++){const q=i*2.399+time*4,h=.18+hash(i+8)*1.25,xx=f.x+Math.cos(q)*r,zz=f.z+Math.sin(q)*r;arc([xx,h,zz],[x,y,z],i,.24*a,c,a*.8);emit(xx,h,zz,.11,c[i%2],a*.9);}ring(f.x,.04,f.z,r,c[0],a*.55);if(big){ring(f.x,.06,f.z,r*1.4,c[1],a*.4);for(let i=0;i<5;i++){const q=i*TAU/5+time*1.6;arc([f.x+Math.cos(q)*r,2.4,f.z+Math.sin(q)*r],[f.x,.30,f.z],i+50,.40,c,a*.55);}}}
  else {for(let j=0;j<(low?10:20);j++){const q=j*2.399+time*4,r=.20+.75*(1-p),xx=x+Math.cos(q)*r,zz=z+Math.sin(q)*r;emit(xx,y+.45*Math.sin(q*2),zz,.13+.07*a,c[j%3],a*.75);if(type==='flying'||type==='water'||type==='grass')line([xx,y+.45*Math.sin(q*2),zz],[x+Math.cos(q+.28)*r,y+.45*Math.sin((q+.28)*2),z+Math.sin(q+.28)*r],c[1],a*.6);}ring(f.x,.04,f.z,.35+a*.35,c[0],a*.5);}
  light(x,y,z,c[0],(style==='thunderstorm'?8:4)*a);
 }
 function travel(p,type,style){const c=pal(type),speed=Math.hypot(p.vx,p.vz)||1,tx=p.vx/speed,tz=p.vz/speed,rx=-tz,rz=tx,x=p.x,z=p.z,y=.76,superMove=p.kind==='super';
  const at=(d,w=0,h=0)=>[x-tx*d+rx*w,y+h,z-tz*d+rz*w];
  if(style==='lightning'){for(let i=0;i<(low?2:4);i++){const w=(i-1.5)*.11;arc(at(1.45,w),at(0,w*.1),i+10,.48,c,.94);}emit(x,y,z,.37,c[1],1);}
  else if(style==='electroball'||style==='darkpulse'||style==='pulse'){const r=style==='electroball'?.48:.35;emit(x,y,z,r*1.7,c[0],.85);emit(x,y,z,r*.75,c[1],.95);for(let j=0;j<3;j++){const angle=time*3+j*PI/3;circle(x,y,z,r,rx*Math.cos(angle)+tx*Math.sin(angle),rz*Math.cos(angle)+tz*Math.sin(angle),c[2],.85,low?12:20);}for(let i=1;i<=5;i++)emit(...at(i*.17),r*(1-i*.13),c[0],.45);}
  else if(style==='thunderstorm'){emit(x,y,z,1.10,c[0],.90);emit(x,y,z,.43,c[1],1);for(let i=0;i<(low?3:6);i++){const q=i*TAU/6+time*8;arc(at(1.4,Math.cos(q)*.7,Math.sin(q)*.7),at(0),i+27,.65,c,.88);}circle(x,y,z,.65,rx,rz,c[1],.75);}
  else if(type==='flying'){const wide=superMove?.95:style==='airblade'?.68:.45;for(let j=0;j<(low?3:5);j++){const shift=j*.17;let prev=at(shift,-wide,0);for(let i=1;i<=14;i++){const u=i/14,w=(u-.5)*2*wide,pt=at(shift+Math.abs(w)*.55,w,Math.sin(u*PI)*.22);line(prev,pt,c[j%2],.85-j*.10);prev=pt;}}for(let j=0;j<9;j++){const q=j*TAU/9+time*9;emit(...at(.15+(j%3)*.2,Math.cos(q)*wide,Math.sin(q)*.23),.16,c[1],.6);}}
  else if(type==='fire'){for(let i=0;i<(low?10:22);i++){const f=i/22,d=f*(style==='flamestream'?1.9:1.0),w=(hash(i+Math.floor(time*16))-.5)*(.2+f*.7),h=(hash(i+71)-.35)*(.2+f*.65);emit(...at(d,w,h),(superMove?.64:.38)*(1-f*.66),c[i%3],.90-f*.43);}emit(x,y,z,.24,c[1],.95);}
  else if(type==='water'){for(let i=0;i<14;i++){const f=i/14,q=i*2.4+time*12,r=(superMove?.50:.24)*f;emit(...at(f*1.6,Math.cos(q)*r,Math.sin(q)*r),.25*(1-f*.5),c[i%3],.85-f*.4);line(at(f*1.2,Math.cos(q)*r,Math.sin(q)*r),at(Math.max(0,f*1.2-.22)),c[1],.7);}}
  else if(type==='grass'){for(let i=0;i<12;i++){const q=i*2.399+time*9,r=superMove?.50:.31,pt=at(i*.06,Math.cos(q)*r,Math.sin(q)*r);emit(...pt,.19,c[i%3],.76);line(pt,at(i*.06+.19,Math.cos(q+.4)*r,Math.sin(q+.4)*r),c[1],.85);}if(style==='solar'){for(let i=0;i<7;i++)emit(...at(i*.21),.55-i*.045,c[i%2],.75);}}
  light(x,y,z,c[0],superMove?8:4);
 }
 function cinematicCue(p,type,origin,height,target,targetHeight){
  if(!p||p.dead||![p.x,p.z,p.vx,p.vz].every(Number.isFinite))return;const c=pal(type),speed=Math.hypot(p.vx,p.vz)||1,ux=p.vx/speed,uz=p.vz/speed,yAt=flightHeight(origin,target,p,height,targetHeight),len=Math.min(1.1,Math.hypot(p.x-origin.x,p.z-origin.z)),n=low?4:7;
  let prev=[p.x-ux*len,yAt(len),p.z-uz*len];for(let i=1;i<=n;i++){const u=i/n,w=Math.sin(i*2.3+time*19)*.12*Math.sin(u*PI),pt=[p.x-ux*len*(1-u)-uz*w,yAt(len*(1-u))+Math.cos(i*2.3+time*19)*.07*Math.sin(u*PI),p.z-uz*len*(1-u)+ux*w];line(prev,pt,c[i%3],.90);prev=pt;if(i%2===0)emit(...pt,.11,c[i%3],.62);}
  light(p.x,yAt(0),p.z,c[0],2.4);
 }
 function impact(f){const q=clamp(f.t/f.dur),a=(1-q)**1.5,type=f.type||(f.kind==='enemy'?enemyType:playerType),c=pal(type),style=attackStyle(type,f.kind,f.id),big=f.kind==='super',r=(big?2.45:1.12)*Math.sqrt(force429(f)),x=f.x,z=f.z,y=Math.max(.16,(f.kind==='enemy'?playerHeight:enemyHeight)*.52);
  contactFan(f,y,c,low,line);
  if(!reduceMotion&&!f.blocked&&q<.68){const fade=(1-q/.68)**2,size=(big?.42:.23),radius=(big?1.22:.72)*Math.sqrt(force429(f));for(let k=0;k<(low?4:8);k++){const ang=k*2.399+hash(k+24)*.25,rr=.12+q*radius*1.8,h=Math.max(.08,y+(hash(k+35)-.35)*rr);emit(x+Math.cos(ang)*rr,h,z+Math.sin(ang)*rr,size*(.7+q),c[k%3],fade*.42);}if(big)ring(x,.12,z,.2+q*r*1.18,c[2],fade*.42);}
  if(f.chainStep>0&&!big&&q<.5){
   const stage=Math.min(3,f.chainStep),side=stage%2?1:-1;
   for(let j=0;j<stage;j++){
    const offset=(j-(stage-1)/2)*.13,reach=.15+q*1.6;
    line([x-side*reach,Math.max(.05,y+offset-reach*.45),z],[x+side*reach,y+offset+reach*.45,z],c[1],a*(1-2*q));
   }
  }
  emit(x,y,z,(big?.43:.52)*(1+q*.5),c[0],a*(big?.35:.74));emit(x,y,z,(big?.20:.21),c[1],a*(big?.36:.8));ring(x,.055,z,.15+q*r,c[0],a*.85);
  if(big||type==='flying')ring(x,.09,z,.20+q*r*.77,c[1],a*.58);
  if(style==='thunderstorm'&&q<.65){for(let j=0;j<(low?3:6);j++){const ang=j*TAU/6+time*2;arc([x+Math.cos(ang)*.6,3.8,z+Math.sin(ang)*.6],[x+Math.cos(ang)*.28,.25,z+Math.sin(ang)*.28],j+55,.62,c,a);}}
  else if(type==='electric'&&q<.60){for(let j=0;j<3;j++){const ang=j*TAU/3+time*4;arc([x,y,z],[x+Math.cos(ang)*r*.60,.2+hash(j+2)*1.2,z+Math.sin(ang)*r*.60],j+78,.35,c,a);}}
  for(let i=0;i<(low?8:big?14:23);i++){const angle=i*2.399,rr=.10+q*r*(.45+hash(i+7)*.7),h=Math.max(.08,y+(hash(i+8)-.4)*rr-q*q*.3),xx=x+Math.cos(angle)*rr,zz=z+Math.sin(angle)*rr;emit(xx,h,zz,(big?.13:.075)*a+.025,c[i%3],a);line([xx,h,zz],[xx+Math.cos(angle)*.23*a,h+.05,zz+Math.sin(angle)*.23*a],c[1],a*.72);}
  light(x,y,z,c[0],a*(reduceMotion?1.5:big?3.2:3.5));
 }
 const ap=active?clamp(active.t/active.dur):0,kind=active?.kind,type=active?.type||playerType,style=attackStyle(type,kind,active?.id);
 if(charge)prepare(player,ux,uz,playerType,attackStyle(playerType,'bolt'),.75+.20*Math.sin(time*5));
 if(active&&!active.hit&&active.name&&kind!=='guard'&&kind!=='super'){
  if(!active.launched&&ap<.42)namedMove(active,'prepare',player,enemy,playerHeight,enemyHeight,ap/.42);
  else if(['basic','rush'].includes(kind))namedMove(active,'travel',player,enemy,playerHeight,enemyHeight,ap);
 }else if(active&&['shot','bolt','super'].includes(kind)&&!active.launched&&!active.hit)prepare(player,ux,uz,type,style,ap/.42);
 if(guard){
  const h=Math.max(.35,Math.min(4,playerHeight||1)),r=Math.max(.42,h*.68);
  const dx=enemy.x-player.x,dz=enemy.z-player.z,len=Math.hypot(dx,dz)||1;
  const facet=(i,k)=>{const a=i*PI/3+PI/6,w=r*k*Math.cos(a),d=r*(.91-.29*k);
   return [player.x+(dx*d-dz*w)/len,Math.max(.045,h*.55+r*k*Math.sin(a)),player.z+(dz*d+dx*w)/len]};
  ring(player.x,.045,player.z,r,0x68ffdc,.55);
  const alpha=reduceMotion?.5:.58+.15*Math.sin(time*5);
  for(let i=0;i<6;i++){
   const p=facet(i,1);line(p,facet(i+1,1),0x92ffe9,alpha);
   line(p,facet(i,.59),0x5bddff,alpha*.65);
   line(facet(i,.59),facet(i+1,.59),0xbafffb,alpha*.75);
   emit(...p,.13*r,0x72ffe7,alpha);
  }
 }
 if(dodge>0&&evadeStart597&&!reduceMotion){
  const dx=player.x-evadeStart597.x,dz=player.z-evadeStart597.z,len=Math.hypot(dx,dz);
  if(len>.025){
   const fade=Math.min(1,dodge/.15),h=Math.min(1.65,Math.max(.4,playerHeight)),n=low?3:5;
   for(let i=0;i<n;i++){
    const v=i/(n-1),back=Math.min(len,.55+.46*Math.sin(v*PI))*fade;
    const pos=t=>[player.x-dx/len*back*t,h*(.18+.48*v+.08*t*t),player.z-dz/len*back*t];
    line(pos(.14),pos(1),evadeStart597.perfect?0xffdc83:0x83dcff,.68*fade);
    emit(...pos(.8),.085*h,0xc0faff,.52*fade);
   }
  }
 }
 if(active?.counter&&!reduceMotion&&!active.hit&&ap<.4){
  const u=ap/.4,h=Math.max(.35,Math.min(2,playerHeight)),r=h*(.82-.54*u);
  for(let i=0;i<6;i++){
   const a=TAU*i/6+u*1.1;
   const tip=k=>[player.x-uz*r*k*Math.cos(a),Math.max(.05,h*.5+r*k*Math.sin(a)),player.z+ux*r*k*Math.cos(a)];
   line(tip(1),tip(.67),0xffd262,Math.sin(PI*u)*.88);
  }
 }
 if(enemyAttack?.phase==='wind'){const q=clamp(enemyAttack.t/(enemyAttack.wind||1.30));prepare(enemy,-ux,-uz,enemyType,attackStyle(enemyType,'bolt'),q);ring(enemy.x,.05,enemy.z,.68+q*.17,0xf98747,.28+q*.42);}
 if(enemyAttack?.projectile&&!enemyAttack.hit){const p={...enemyAttack.projectile,kind:'bolt',type:enemyType};if(hasTrail(enemyType))cinematicCue(p,enemyType,enemy,enemyHeight,player,playerHeight);else travel(p,enemyType,attackStyle(enemyType,'bolt'));}
 if(!active?.name&&(kind==='basic'||kind==='rush')){const k=clamp(1-Math.abs(ap-.40)/.20);for(let i=0;i<6;i++){const w=(i%2?1:-1)*(.13+i*.04);line([player.x-ux*.1+sx*w,.23+i*.07,player.z-uz*.1+sz*w],[player.x-ux*.65+sx*w,.20+i*.07,player.z-uz*.65+sz*w],0xfff6dd,k*.65);}}
 for(const p of projectiles){if(p.dead)continue;if(p.name&&p.kind!=='super'&&namedMove(p,'travel',player,enemy,playerHeight,enemyHeight,0,p))continue;if(p.kind!=='super'&&hasTrail(p.type||type)){cinematicCue(p,p.type||type,player,playerHeight,enemy,enemyHeight);continue;}const out=projectileVFX({...p,type:p.type||type},time,low);sprites.unshift(...out.sprites);lines.unshift(...out.lines);rings.unshift(...out.rings);light(p.x,.76,p.z,pal(p.type||type)[0],p.kind==='super'?3.5:3);}
 const accents={sprites:[],lines:[],rings:[]};for(const f of fx)if(f.actual&&!f.blocked){if(f.name&&f.kind!=='super'&&namedMove(f,'impact',f.kind==='enemy'?enemy:player,{x:f.x,z:f.z},f.kind==='enemy'?enemyHeight:playerHeight,f.kind==='enemy'?playerHeight:enemyHeight,clamp(f.t/Math.min(f.dur,.48))))continue;impact(f);const out=cinematicImpact({...f,type:f.type||(f.kind==='enemy'?enemyType:playerType)},low);const extra=accentEffects({...f,type:f.type||(f.kind==='enemy'?enemyType:playerType)},low);for(const k of Object.keys(accents))accents[k].push(...extra[k],...out[k]);}sprites.unshift(...accents.sprites);lines.unshift(...accents.lines);rings.unshift(...accents.rings);
 for(const [mon,on,typ] of [[player,awakeP,playerType],[enemy,awakeE,enemyType]])if(on){const c=pal(typ);ring(mon.x,.07,mon.z,.8+.12*Math.sin(time*5),c[0],.65);for(let j=0;j<(low?4:8);j++){const a=j*TAU/8+time*2.7,r=.55+.13*Math.sin(time*4+j),y=.2+((time*.6+j*.19)%1)*1.6;emit(mon.x+Math.cos(a)*r,y,mon.z+Math.sin(a)*r,.15,c[j%3],.65)}}
 const sig=active?.signature,af=fx.find(x=>x.signature&&x.actual&&!x.blocked);if(sig||af){const st=af?.signature||sig,p=af?clamp(af.t/af.dur):clamp(active.t/active.dur),amp=af?(1-p)**1.4:Math.sin(p*PI),origin=af?{x:af.x,z:af.z}:player,end=af?origin:enemy,col=pal(af?.type||active?.type),n=low?8:16,seed=(af?.species||active?.species||1)*.137;const ss=[],ll=[],rr=[];const S=(x,y,z,size,color,alpha)=>{if(alpha>0)ss.push({x,y,z,size,color,alpha:clamp(alpha)})},L=(a,b,color,alpha)=>{if(alpha>0)ll.push({a,b,color,alpha:clamp(alpha)})};for(let j=0;j<n;j++){const q=j*TAU/n+seed,progress=af?p:clamp((p-.27)/.65),x=mix(origin.x,end.x,progress),z=mix(origin.z,end.z,progress),r=(.35+progress*(af?2:1.1))*amp+.12,h=.8+Math.sin(q*2+time*5)*r*.35,ang=q+time*(st==='vortex'?9:4);if(st==='storm'){const xx=end.x+Math.cos(q)*r,zz=end.z+Math.sin(q)*r;L([xx,.15,zz],[xx+.25*Math.sin(q),2.6+Math.cos(q)*.6,zz],col[j%3],amp*.68);S(xx,.3+progress,zz,.12+amp*.11,col[j%3],amp*.75)}else if(st==='slashes'){const a=[x+Math.cos(q)*r,.35+j%3*.38,z+Math.sin(q)*r],b=[x+Math.cos(q+.95)*r,1.35-j%3*.15,z+Math.sin(q+.95)*r];L(a,b,col[j%3],amp*.9);S(...b,.16,col[1],amp*.75)}else if(st==='beam'){const u=j/(n-1),w=.20*Math.sin(q+time*7),a=[mix(origin.x,end.x,u)+sx*w,.8+Math.cos(q)*.18,mix(origin.z,end.z,u)+sz*w];S(...a,.25+amp*.13,col[j%3],amp*.6);if(j<n-1)L(a,[mix(origin.x,end.x,(j+1)/(n-1)),.8,mix(origin.z,end.z,(j+1)/(n-1))],col[1],amp*.65)}else{const rad=st==='comet'?r*.55:r,xx=x+Math.cos(ang)*rad,zz=z+Math.sin(ang)*rad,yy=st==='spiral'?.45+(j/n)*1.3:st==='vortex'?.22+(j/n)*1.65:h;S(xx,yy,zz,st==='comet'?.29:.14+amp*.12,col[j%3],amp*.75);L([xx,yy,zz],[x+Math.cos(ang+.5)*rad,yy+.15,z+Math.sin(ang+.5)*rad],col[1],amp*.60)}}if(af)rr.push({x:origin.x,y:.08,z:origin.z,r:.2+p*2.7,color:col[0],alpha:amp*.7});sprites.unshift(...ss);lines.unshift(...ll);rings.unshift(...rr);}
 const premium=cinematic43({time,active,player,enemy,projectiles,fx,charge,energy,sequence,result,playerHeight,enemyHeight,playerType,enemyType,reduceMotion},low,pal);sprites.unshift(...premium.sprites);lines.unshift(...premium.lines);rings.unshift(...premium.rings);lights.push(...premium.lights);
 if(!sequence)contact48(fx.filter(f=>!f.name||f.kind==='super'||f.blocked),low,reduceMotion,playerType,enemyType,playerHeight,enemyHeight,pal,sprites,lines,rings);
 const signature62=sampleUltimate62({time,active,player,enemy,projectiles,fx,playerType,enemyType,playerHeight,enemyHeight,sequence,reduceMotion},low,pal);
 sprites.unshift(...signature62.sprites);lines.unshift(...signature62.lines);rings.unshift(...signature62.rings);
 return {sprites:sprites.slice(0,low?70:150),lines:lines.slice(0,low?180:420),rings:rings.slice(0,8),lights:lights.sort((a,b)=>b.intensity-a.intensity).slice(0,2)};
}
