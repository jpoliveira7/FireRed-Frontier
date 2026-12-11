function clamp407(v,min=0,max=1){return Math.max(min,Math.min(max,Number.isFinite(v)?v:min))}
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
function motion407(a,progress,mode,reduce=false){
 const u=clamp407(progress);if(reduce||!['rush','attack','strike','wind','guard'].includes(mode))return {lean:0,roll:0,lift:0};
 const q=Math.sin(Math.PI*u),s=Math.sin(2*Math.PI*u),m=motif407(a);
 const v=({dash:[-.10*q,0,.025*q],strike:[-.055*q,.075*s,.015*q],slash:[-.035*q,.10*s,.028*q],beam:[-.065*q,0,0],lightning:[.035*s,.035*s,0],pulse:[.055*s,0,0],shield:[.04*q,0,0],orb:[.035*s,.035*q,0],flame:[-.06*q,.025*s,0],water:[-.045*q,.045*s,0],crystal:[.045*s,0,.014*q],leaves:[-.035*q,.05*s,.015*q],orbit:[.025*s,.045*s,0]})[m]||[0,0,0];
 return {lean:v[0],roll:v[1],lift:v[2]};
}
function effects407(a,p,e,shots,low,emit,line,color,height=1.4,width=1){
 if(!a||a.kind==='super'||!Number.isFinite(a.dur)||a.dur<=0)return 0;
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
