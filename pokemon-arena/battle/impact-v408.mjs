// 40.8 — confirmed-hit geometry; visual only, bounded by quality and accessibility.
export function impact408(f,height,width,low,reduced,emit,line,color){
 if(!f?.actual||!Number.isFinite(f.t)||f.t<0||!Number.isFinite(f.x)||!Number.isFinite(f.z))return 0;
 const big=f.kind==='super',life=big?.58:.34,u=f.t/life;if(u>=1)return 0;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,Number.isFinite(n)?n:a)),h=clamp(height,.08,12),w=clamp(width,.08,10),s=clamp(Math.sqrt(h*w)*.6,.09,2.4),k=(1-u)**1.5,c=color(f.type),count=reduced?3:low?(big?6:4):(big?12:7),r=s*(.12+(big?1.3:.85)*(1-(1-u)**2));let calls=0;
 const E=(p,size)=>{emit(p,size,c,k);calls++},L=(a,b,th)=>{line(a,b,c,th);calls++};
 for(let j=0;j<count;j++){
  const a=j*2*Math.PI/count+.31,dx=Math.cos(a),dz=Math.sin(a),x=f.x+r*dx,z=f.z+r*dz,y=Math.max(.035,h*.45+s*(.13+u*.44-u*u*.53+(j%3)*.10)),p=[x,y,z],q=Math.max(.001,s*.05*k);
  if(f.type==='electric'){L(p,[x-dx*s*.22*k,y+s*.12*k,z-dz*s*.22*k],q*.42);}
  else if(['ice','rock','ground','steel'].includes(f.type)){E(p,[q,q*2.7,q*.7]);}
  else if(['fire','water','grass','bug','poison'].includes(f.type)){E(p,[q*(f.type==='grass'?2:1),q*(f.type==='fire'?3:1.6),q]);}
  else{L(p,[x+dx*s*.26*k,y+s*.08*k,z+dz*s*.26*k],q*.55);}
  if(big&&!reduced){const b=a+2*Math.PI/count;L([x,.045,z],[f.x+r*Math.cos(b),.045,f.z+r*Math.sin(b)],q*.45);}
 }
 return calls;
}
