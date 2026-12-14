import {cinematicStrike4258} from './cinematic-strikes-v4258.mjs?v=428000';
function clamp407(v,min=0,max=1){return Math.max(min,Math.min(max,Number.isFinite(v)?v:min))}
export function moveVisualProfile(a={}){
 const n=String(a.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 let family;
 if(a.kind==='guard'||/protecao|escudo|barreira/.test(n))family='shield';
 else if(/investida.*fogo|flame charge|nitro.*carga|roda de fogo/.test(n))family='firedash';
 else if(/brasa|ember/.test(n))family='ember';
 else if(/lanca.chamas|flamethrower|fire blast|rajada de fogo/.test(n))family='stream';
 else if(/pulso|onda|voz|wave|pulse/.test(n))family='pulse';
 else if(/explosao|erupcao|tempestade|vendaval|storm|blast|vulcan|ciclone/.test(n))family='burst';
 else if(/trovao|relampago|thunder|raio|choque|spark|descarga/.test(n))family='lightning';
 else if(/corte|garra|lamina|shuriken|slash|navalha|espada|folha/.test(n))family='slash';
 else if(/mordida|presa|bite|crunch/.test(n))family='bite';
 else if(/soco|punho|chute|pontape|punch|kick|martelo|pancada|palma/.test(n))family='strike';
 else if(/canhao|jato|beam|laser|lazer|solar|hidro/.test(n))family='beam';
 else if(/bola|esfera|semente|fragmento|rocha|ball|osso/.test(n))family='orb';
 else if(/rapido|investida|cabecada|bicada|tackle|rush|dash/.test(n)||['rush','basic'].includes(a.kind))family='dash';
 else family=({fire:'stream',water:'wave',ice:'crystal',electric:'lightning',grass:'leaves',bug:'swarm',poison:'orb',rock:'crystal',ground:'crystal',steel:'slash',psychic:'orbit',ghost:'orbit',dark:'orbit',fairy:'orbit',flying:'wave',fighting:'strike',dragon:'stream'})[a.type]||'pulse';
 let h=2166136261;for(const c of (n||String(a.id??a.type??'')))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
 return {family,key:n||String(a.id??''),variant:(h%17)/16,spin:h%2?1:-1};
}

function motif407(a={}){
 const n=String(a.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),k=a.kind;
 if(k==='guard')return 'shield';
 if(k==='super')return 'super';
 if(/trovao|relampago|thunder|raio|choque|spark|descarga/.test(n))return 'lightning';
 if(/corte|garra|lamina|shuriken|slash|navalha/.test(n))return 'slash';
 if(/soco|punho|chute|pontape|punch|kick/.test(n))return 'strike';
 if(/lanca|canhao|jato|beam|lazer|laser/.test(n))return 'beam';
 if(/pulso|onda|voz|wave|pulse/.test(n))return 'pulse';
 if(/bola|esfera|semente|fragmento|rocha|ball/.test(n))return 'orb';
 if(/rapido|investida|cabecada|bicada|tackle|rush|mordida/.test(n)||k==='rush'||k==='basic')return 'dash';
 return ({fire:'flame',water:'water',ice:'crystal',electric:'lightning',grass:'leaves',bug:'leaves',poison:'orb',rock:'crystal',ground:'crystal',steel:'crystal',psychic:'pulse',ghost:'orbit',dark:'orbit',fairy:'orbit',flying:'slash',fighting:'strike',dragon:'flame'})[a.type]||((k==='shot'||k==='bolt')?'orb':'pulse');
}
function cinematic411(m,progress,mode,reduce=false){
 const u=Math.max(0,Math.min(1,Number.isFinite(progress)?progress:0));
 if(reduce||!['rush','attack','strike','wind','guard'].includes(mode))return {lean:0,roll:0,lift:0};
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const pulse=(a,b,c)=>u<=b?smooth((u-a)/(b-a)):1-smooth((u-b)/(c-b));
 const prep=pulse(0,.19,.41),release=pulse(.20,.46,.74),settle=pulse(.49,.69,1);
 const wave=Math.sin(u*Math.PI*4)*release;
 const profiles={
 dash:[.075,-.17,.035,0,.065],strike:[.10,-.14,.055,.10,.045],slash:[.065,-.11,.03,.17,.065],
 beam:[.10,-.085,.06,0,.01],lightning:[.04,-.055,.035,.075,.025],pulse:[.07,-.04,.05,.035,.015],
 shield:[-.03,.065,-.025,0,0],orb:[.08,-.075,.035,.05,.025],flame:[.08,-.12,.045,.045,.02],
 water:[.065,-.09,.035,.075,.03],crystal:[.08,-.065,.025,.035,.07],leaves:[.06,-.075,.035,.10,.055],
 orbit:[.04,-.045,.025,.075,.045],super:[.12,-.14,.065,.045,.07]
 };
 const v=profiles[m]||profiles.pulse;
 return {lean:v[0]*prep+v[1]*release+v[2]*settle,roll:v[3]*wave,lift:v[4]*release};
}
function motion407(a,progress,mode,reduce=false){const step=clamp407(a?.chainStep,0,3),u=clamp407(progress);
 const linked=step>0&&['basic','rush'].includes(a?.kind)&&!reduce;
 const phase=linked?u+.025*step*Math.sin(Math.PI*u)**2:u;
 const named=moveVisualProfile(a),mapping={firedash:'dash',ember:'orb',stream:'flame',burst:'super',bite:'strike',wave:'water',swarm:'leaves'};
 const pose=cinematic411(a?.name?(mapping[named.family]||named.family):motif407(a),phase,mode,reduce);
 if(a?.name&&!reduce&&['rush','attack','strike','wind','guard'].includes(mode)){
  const beat=Math.sin(Math.PI*phase)**2,scale=.82+.38*named.variant;
  pose.lean*=scale;pose.roll=pose.roll*scale+named.spin*.018*beat;pose.lift*=scale;
  if(named.family==='firedash')pose.lean-=.035*beat;
  const arc=(start,end)=>phase<=start||phase>=end?0:Math.sin(Math.PI*(phase-start)/(end-start))**2;
  const side=named.spin;
  if(named.family==='bite'){
   pose.lean=.19*arc(0,.39)-.29*arc(.31,.67)+.07*arc(.55,.95);
   pose.roll=side*.095*arc(.18,.63);pose.lift=.068*arc(.23,.59);
  }else if(named.family==='dash'){
   pose.lean+=.095*arc(.01,.29)-.115*arc(.21,.62);
   pose.roll+=side*.13*(arc(.12,.42)-arc(.4,.69));
  }else if(named.family==='slash'){
   pose.roll+=side*.19*(arc(.03,.38)-arc(.3,.72));
   pose.lift+=.06*arc(.2,.65);
  }else if(named.family==='shield'){
   pose.lean+=.13*arc(0,.34);pose.roll=0;pose.lift=0;
  }else if(named.family==='lightning'){
   pose.lean+=.065*(arc(.25,.44)-arc(.44,.62));
   pose.lift+=.085*arc(.13,.7);
  }else if(named.family==='beam'||named.family==='stream'){
   pose.lean+=.1*arc(.36,.88);pose.roll*=.32;
  }
 }
 if(!reduce&&a?.chainStep>0&&['basic','rush'].includes(a.kind)&&['rush','attack','strike'].includes(mode)){
  const beat=Math.sin(Math.PI*phase)**2;
  pose.roll+=(a.chainStep%2?-.09:.09)*beat;
  pose.lean-=.018*step*beat;
 }
 return pose}
function effects407(a,p,e,shots,low,emit,line,color,height=1.4,width=1,targetHeight=height){
 if(!a||a.kind==='super'||!Number.isFinite(a.dur)||a.dur<=0)return 0;
 if((a.kind==='shot'||a.kind==='bolt')&&(a.hit||(a.launched&&!shots?.some(s=>!s.dead))))return 0;
 if(cinematicStrike4258({...a,motif:motif407(a)},p,e,shots,low,emit,line,height,width,targetHeight))return 1;
 const u=clamp407(a.t/a.dur),k=Math.sin(Math.PI*u),m=motif407(a);if(k<.025)return 0;
 const h=clamp407(height,.25,12),w=clamp407(width,.20,9),scale=clamp407(Math.sqrt(h*w)*.55,.20,1.35),y=h*.56,c=color(a.type),dx=e.x-p.x,dz=e.z-p.z,len=Math.hypot(dx,dz)||1,ux=dx/len,uz=dz/len,rx=-uz,rz=ux,shot=shots?.find(x=>!x.dead&&Number.isFinite(x.x)&&Number.isFinite(x.z)),o=shot||p,cy=shot&&Number.isFinite(shot.y)?Math.max(.06,shot.y):y,N=low?4:8;let count=0;
 const at=(r,dy,side)=>[o.x+scale*(ux*r+rx*side),Math.max(.035,cy+dy*scale),o.z+scale*(uz*r+rz*side)];
 const L=(a,b,r=.025)=>{line(a,b,c,Math.max(.006,r*k*scale));count++};
 const E=(p,x,y,z)=>{emit(p,[x*scale*k,y*scale*k,z*scale*k],c,k);count++};
 for(let j=0;j<N;j++){
  const t=j/N,ang=t*2*Math.PI,phase=ang+u*6,sg=j%2?1:-1;
  if(m==='lightning'){const side=sg*(.15+.25*Math.sin(j*3+u*22));L(at(.05,t*1.35-.65,side),at(.16,t*1.35-.45,-side));}
  else if(m==='slash'){const v=(t-.5)*1.6;L(at(.35+.35*Math.cos(ang),v,-.58*k),at(.65+.35*Math.cos(ang+.45),v+.25,.58*k),.035);}
  else if(m==='strike'){if(u>.32&&u<.79)L(at(.35+t*.5,(t-.5)*.8,sg*.1),at(.85+t*.5,(t-.5)*.8,sg*.32),.041);}
  else if(m==='dash'){L(at(-1.1,t*.65-.4,(t-.5)*1.15),at(-.1,t*.65-.35,(t-.5)*1.15),.026);}
  else if(m==='beam'){L(at(-.6-t*.65,Math.cos(ang)*.14,Math.sin(ang)*.14),at(.42,0,0),.018);}
  else if(m==='shield'||m==='pulse'){const r=m==='shield'?.65:.16+.95*u;L(at(.15,Math.sin(ang)*r,Math.cos(ang)*r),at(.15,Math.sin(ang+2*Math.PI/N)*r,Math.cos(ang+2*Math.PI/N)*r),.037);}
  else if(m==='orb'||m==='orbit'){const r=m==='orbit'?.58:.32;E(at(.22+Math.cos(phase)*r,Math.sin(phase)*r,Math.cos(phase*1.3)*r),.065,.065,.065);}
  else if(m==='flame'){E(at(t*.72,(t-.3)*.65+Math.sin(phase)*.12,sg*.18*(1-t)),.12*(1-t)+.03,.22*(1-t)+.04,.10);}
  else if(m==='water'){L(at(-.3+t*.9,Math.sin(phase)*.25,Math.cos(phase)*.32),at(.1+t*.9,Math.sin(phase+.8)*.25,Math.cos(phase+.8)*.32),.036);}
  else if(m==='crystal'){E(at(.45+t*.45,-.3+t*.5,Math.cos(phase)*.45),.10,.22,.07);}
  else if(m==='leaves'){E(at(.1+t*.85,Math.sin(phase)*.42,Math.cos(phase)*.42),.13,.055,.025);}
 }
 if(m==='beam')L(at(-.45,0,0),at(.75,0,0),.11);
 if(m==='orb')E(at(.22,0,0),.23,.23,.23);
 return count;
}
export {motif407,motion407,effects407};
