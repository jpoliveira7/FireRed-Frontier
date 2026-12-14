// v43: bounded, render-only cinematic geometry. No combat state mutation.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),tau=Math.PI*2;
const pulse=u=>Math.sin(Math.PI*clamp(u));
export function cinematic43({time=0,active,player,enemy,projectiles=[],fx=[],charge=false,energy=0,sequence=null,result=0,playerHeight=1.4,enemyHeight=1.4,playerType='normal',enemyType='normal',reduceMotion=false},low,palette){
 const sprites=[],lines=[],rings=[],lights=[],n=low||reduceMotion?6:14, t=reduceMotion?0:time, h=v=>clamp(Number.isFinite(v)?v:1.4,.15,6);
 const emit=(x,y,z,size,color,alpha)=>{if(size>0&&alpha>.01)sprites.push({x,y,z,size,color,alpha:clamp(alpha)})};
 const line=(a,b,color,alpha)=>{if(alpha>.01)lines.push({a,b,color,alpha:clamp(alpha)})};
 const ring=(x,y,z,r,color,alpha)=>{if(alpha>.01&&r>0)rings.push({x,y,z,r,color,alpha:clamp(alpha)})};
 function aura(o,height,type,u,phase,seed=0){
  if(!o)return;const c=palette(type),a=clamp(u),H=h(height),r=clamp(H*.48,.18,1.35),spin=seed%2?1:-1;
  ring(o.x,.055,o.z,r*(.65+.65*a),c[0],.48*a);
  if(!reduceMotion)ring(o.x,.075,o.z,r*(1.15+.4*a),c[2],.22*a);
  for(let i=0;i<n;i++){const f=i/n,ang=f*tau+spin*t*1.9+seed*.13,rad=r*(phase==='charge'?(1.3-.62*a):(.6+.42*f)),y=H*(.12+.78*((f+(reduceMotion?0:t*.42))%1));
   const x=o.x+Math.cos(ang)*rad,z=o.z+Math.sin(ang)*rad;
   emit(x,y,z,.055+.035*a,c[i%3],.65*a);
   line([x,y,z],[o.x+Math.cos(ang+.24)*rad,y+H*.11,o.z+Math.sin(ang+.24)*rad],c[2],.5*a);
  }
  lights.push({x:o.x,y:H*.58,z:o.z,color:c[0],intensity:2.6*a});
 }
 if(charge&&!active)aura(player,playerHeight,playerType,.25+.75*clamp(energy/100),'charge');
 if(active?.kind==='super'&&!active.hit){
  const u=clamp(active.t/Math.max(.01,active.dur)),type=active.type||playerType,c=palette(type),H=h(playerHeight);
  if(!active.launched){const a=clamp(u/.42);aura(player,H,type,.35+.65*a,'charge',Number(active.species)||0);
   const r=.18+.22*a;emit(player.x,H*.55,player.z,r,c[1],.82*a);
  }else{const q=projectiles.find(x=>!x.dead&&x.kind==='super');if(q){const Y=Number.isFinite(q.y)?Math.max(.04,q.y):H*.55,dx=q.vx||0,dz=q.vz||0,d=Math.hypot(dx,dz)||1;
   for(let i=0;i<n;i++){const f=i/n,ang=f*tau+t*3,r=.13+f*.23,x=q.x-dx/d*f*.9-dz/d*Math.cos(ang)*r,z=q.z-dz/d*f*.9+dx/d*Math.cos(ang)*r;
    emit(x,Y+Math.sin(ang)*r,z,.11*(1-f*.65),c[i%3],.85*(1-f));}
   emit(q.x,Y,q.z,.22,c[1],.9);
  }}
 }
 const impact=[...fx].reverse().find(x=>x.actual&&x.kind==='super'&&x.t>=0&&x.t<.62);
 if(impact){const u=clamp(impact.t/.62),a=(1-u)**1.5,c=palette(impact.type||playerType),r=.2+u*2.15;
  ring(impact.x,.06,impact.z,r,c[0],a*.78);ring(impact.x,.09,impact.z,r*.66,c[2],a*.55);
  for(let i=0;i<n;i++){const ang=i*tau/n,dx=Math.cos(ang),dz=Math.sin(ang),Y=h(enemyHeight)*(.18+.45*pulse(u));
   line([impact.x+dx*r*.55,Y,impact.z+dz*r*.55],[impact.x+dx*r,Y*.55,impact.z+dz*r],c[i%3],a*.75);}
 }
 if(sequence){const u=clamp(sequence.t/Math.max(.01,sequence.duration));let side=sequence.side||0;
  if(sequence.kind==='start')side=u<.37?0:u<.74?1:-1;
  if(sequence.kind==='result')side=result>0?0:result<0?1:-1;
  if(sequence.kind==='ko'&&!reduceMotion){
   const f=side?enemy:player,H=h(side?enemyHeight:playerHeight),v=clamp((u-.15)/.56);
   if(f&&v>0&&v<1){
    const r=clamp(.65*H,.35,1.35);
    ring(f.x,.046,f.z,r*(.42+1.25*v),0xffcf94,.54*pulse(v));
    for(let i=0;i<n;i++){
     const a=tau*i/n,d=r*(.35+v*(.65+i%3*.21));
     emit(f.x+Math.cos(a)*d,.05+pulse(v)*r*.23,f.z+Math.sin(a)*d,.13*r,0xffddb4,.5*pulse(v))
    }
   }
  }
  if(sequence.kind==='result'&&result!==0&&!reduceMotion){
   const f=result>0?player:enemy,H=h(result>0?playerHeight:enemyHeight),r=clamp(H*.64,.32,1.65);
   const color=result>0?0xffd675:0x9abdec;
   for(let i=0;i<n;i++){
    const a=tau*i/n+u*1.6,v=(i*.618+u*1.25)%1,x=f.x+Math.cos(a)*r,z=f.z+Math.sin(a)*r;
    const y=.08+v*H*1.35,fade=pulse(v)*pulse(u);
    emit(x,y,z,.092*r,color,fade);line([x,y,z],[x,y+.12*r,z],color,.76*fade);
   }
  }
  if(['start','switch','result'].includes(sequence.kind)&&side>=0){const v=sequence.kind==='start'?(side===0?u/.37:(u-.37)/.37):u;
   aura(side?enemy:player,side?enemyHeight:playerHeight,side?enemyType:playerType,pulse(v)*.9,'scene',side+1);}
 }
 return {sprites,lines,rings,lights};
}
