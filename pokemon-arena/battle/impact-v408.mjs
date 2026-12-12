// 45.0 — Elemental Effects: deterministic confirmed-hit geometry; no simulation or model writes.
export function impact408(f,height,width,low,reduced,emit,line,color){
 if(!f?.actual||!Number.isFinite(f.t)||f.t<0||!Number.isFinite(f.x)||!Number.isFinite(f.z))return 0;
 const big=f.kind==='super',life=big?.66:.43,u=f.t/life;if(u>=1)return 0;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,Number.isFinite(n)?n:a)),h=clamp(height,.08,12),w=clamp(width,.08,10),s=clamp(Math.sqrt(h*w)*.6,.09,2.4),k=(1-u)**1.5*(f.blocked?.62:1),c=color(f.type),count=reduced?3:low?(big?6:4):(big?10:7),r=s*(.12+(big?1.3:.85)*(1-(1-u)**2)),tau=2*Math.PI;
 const hi=c.map(v=>Math.min(1,v*.72+.25)),dark=c.map(v=>v*.55),q=Math.max(.001,s*.05*k),y0=h*.45;let calls=0;
 const P=(a,rad,y)=>[f.x+Math.cos(a)*rad,Math.max(.035,y),f.z+Math.sin(a)*rad];
 const E=(p,size,col=c,alpha=k)=>{emit(p,size,col,alpha);calls++};
 const L=(a,b,th=q*.55,col=c)=>{if(Math.hypot(...a.map((v,i)=>v-b[i]))>1e-5){line(a,b,col,th);calls++}};
 for(let j=0;j<count;j++){
  const a=j*tau/count+.31+(f.type==="water"?u*1.35:f.type==="fire"?u*.48:0),sg=j%2?1:-1,y=y0+s*(.13+u*.44-u*u*.53+(j%3)*.10+(f.type==="fire"?u*.75:f.type==="water"?u*(.65-u):0)),p=P(a,r,y);
  if(reduced){E(p,[q,q*1.35,q]);continue}
  switch(f.type){
   case 'fire': E(p,[q*1.5,q*3.4,q*1.5],j%2?c:dark);L(P(a,r*.65,y-s*.13),P(a+.18,r,y+s*.17),q*.72,hi);break;
   case 'water': L(P(a,r*.70,y-s*.10),P(a+.34,r,y+s*.07),q*1.2,c);E(P(a+.10,r*1.09,y+s*.13),[q,q*1.7,q],hi);break;
   case 'electric': {const b=P(a+sg*.23,r*.68,y+s*.20),d=P(a-sg*.12,r*.43,y-s*.10);L(p,b,q*.74,hi);L(b,d,q*.54,c);break}
   case 'grass': case 'bug': {const b=P(a+.24,r*.83,y+s*.12),d=P(a-.24,r*.83,y-s*.07);L(b,p,q*.62,hi);L(p,d,q*.8,c);break}
   case 'ice': case 'rock': case 'ground': case 'steel': {const earth=f.type==='ground',v=earth?.045:y;E(P(a,r,v),[q*1.3,q*(earth?1:3.0),q*.75],j%2?c:hi);L(P(a,r*.74,v),P(a+.12,r*1.07,v+s*(earth?.055:.18)),q*.52,dark);break}
   case 'psychic': case 'ghost': case 'dark': case 'fairy': {const twist=u*1.6,rr=r*(j%2?.76:1);L(P(a+twist,rr,y),P(a+twist+.42,rr,y+s*.12),q*.8,c);E(P(a+twist,rr,y),[q*.85,q*(f.type==='fairy'?2.4:1.2),q*.85],hi);break}
   case 'poison': E(p,[q*1.7,q*1.15,q*1.7],dark);E(P(a+.12,r*.87,y+s*.13),[q*.7,q*.7,q*.7],hi);break;
   case 'dragon': case 'flying': L(P(a-.35,r*.68,y-s*.08),P(a+.15,r,y+s*.16),q*.92,c);L(p,P(a+.36,r*.82,y+s*.12),q*.45,hi);break;
   default: L(P(a,r*.55,y-s*.07),P(a,r*1.13,y+s*.11),q*1.1,hi);E(p,[q,q*1.4,q],c);
  }
  if(big&&!low&&u<.74){
   const radius=s*(.22+1.65*(1-(1-u)**3)),b=a+u*.48;
   const lift=f.type==='water'?.14:f.type==='fire'?.22:f.type==='electric'?.08:.04;
   const base=.055+s*lift*Math.sin(Math.PI*u/.74);
   L(P(b,radius,base),P(b+tau/count,radius,base),q*.95*(1-u/.74),j%2?hi:c);
  }
 }
 return calls;
}
