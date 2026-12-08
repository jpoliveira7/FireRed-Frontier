const ArenaAnimation=(()=>{
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),tau=Math.PI*2;
const rigs={
1:[.55,.65,.24,.15],2:[.55,.65,.22,.20],3:[.48,.65,.17,.24],4:[.35,.72,.28,.16],5:[.35,.72,.30,.18],6:[.26,.60,.25,.40],7:[.39,.72,.25,.12],8:[.38,.71,.24,.20],9:[.42,.70,.18,.22],25:[.29,.70,.37,.31],26:[.30,.72,.32,.34],133:[.33,.68,.32,.34],252:[.35,.70,.32,.24],253:[.34,.73,.32,.26],254:[.33,.73,.26,.34],92:[.45,.65,.03,.35],93:[.42,.60,.10,.29],94:[.34,.68,.26,.27],150:[.32,.71,.18,.36],149:[.33,.63,.24,.38],74:[.43,.68,.03,.29],75:[.40,.70,.20,.25],95:[.27,.60,.12,.32],109:[.48,.66,.03,.23],110:[.48,.66,.03,.28],63:[.32,.70,.04,.32],64:[.34,.71,.20,.23],65:[.34,.72,.10,.22],111:[.42,.68,.25,.16],112:[.36,.71,.23,.21],16:[.37,.60,.12,.45],17:[.36,.60,.13,.43],19:[.36,.68,.34,.30],10:[.38,.72,.22,.22],60:[.37,.73,.25,.29],61:[.38,.70,.29,.15],131:[.28,.65,.07,.29],66:[.32,.71,.29,.22],67:[.33,.71,.23,.28]};
function envelope(f,t,ko,win){let walk=clamp(Math.hypot(f.vx||0,f.vy||0)/105,0,1),phase=t*10+f.d.id*.39,wind=f.action?clamp(1-f.wind/f.action.max,0,1):0,release=f.release?clamp(1-(t-f.release.at)/.38,0,1):0;return {walk,phase,wind:Math.sin(wind*Math.PI),release:Math.sin(release*Math.PI),channel:f.channel?1:0,guard:f.guard?1:0,dash:f.dashLeft>0?1:0,hit:clamp((f.hit||0)/.30,0,1),special:f.special?Math.sin(Math.PI*(1-f.special.left/f.special.max)):0,ko:f.hp<=0?clamp(ko/.8,0,1):0,win:win?Math.sin(Math.PI*clamp(ko/.95,0,1)):0,sleep:f.sleep>0?1:0}}
function vertex(id,kind,u,v,e){let [head,hips,legs,edges]=rigs[id]||[.35,.72,.2,.2],side=u<.5?-1:1,edge=Math.pow(Math.abs(u-.5)*2,1.5),top=Math.max(0,1-v/head),foot=clamp((v-hips)/(1-hips),0,1),mid=Math.sin(Math.PI*v),phase=e.phase+side*Math.PI/2,wing=kind==='wing',float=['hover','meditate'].includes(kind),dx=0,dy=0;
 dx+=top*Math.sin(e.phase*.31)*.009;
 dy+=mid*Math.sin(e.phase*.23)*.008;
 if(wing){dy+=edge*Math.sin(e.phase*.78)*edges*.14*(.45+e.walk);dx+=side*edge*Math.cos(e.phase*.78)*.018}else if(float){dx+=edge*mid*Math.sin(e.phase*.34+side)*edges*.10;dy+=edge*mid*Math.cos(e.phase*.36+side)*.018}else if(kind==='serpent'||kind==='crawl'){dx+=Math.sin(e.phase-v*7)*(.012+e.walk*.027)*v;dy+=Math.sin(e.phase-u*6)*.016*e.walk}else{dx+=Math.cos(phase)*foot*legs*.14*e.walk;dy-=Math.max(0,Math.sin(phase))*foot*legs*.12*e.walk;dx+=Math.sin(e.phase*.7+v*5)*edge*edges*.07*(.3+e.walk)}
 dx+=side*edge*mid*(e.wind*-.035+e.release*.06+e.guard*-.045+e.special*.035);
 dy+=top*(e.wind*.035-e.release*.045+e.guard*.055+e.sleep*.06);
 dy+=foot*(-e.win*.045+e.hit*.018);
 dx+=side*edge*e.channel*Math.sin(e.phase*2.7)*.007;
 dx+=mid*e.hit*.022;dy+=mid*e.hit*.015;
 return [clamp(u+dx,-.12,1.12),clamp(v+dy,-.12,1.12)]}
function affine(a,b,c,A,B,C){let ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-a[0],vy=c[1]-a[1],det=ux*vy-uy*vx;if(Math.abs(det)<1e-8)return null;let X=B[0]-A[0],Y=B[1]-A[1],U=C[0]-A[0],V=C[1]-A[1],m=(X*vy-U*uy)/det,n=(Y*vy-V*uy)/det,p=(U*ux-X*vx)/det,q=(V*ux-Y*vx)/det;return [m,n,p,q,A[0]-m*a[0]-p*a[1],A[1]-n*a[0]-q*a[1]]}
function paint(c,img,w,h,id,kind,e){let nx=4,ny=5,pad=12,iw=w-pad*2,ih=h-pad*2,src=[],dst=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){let u=i/nx,v=j/ny,z=vertex(id,kind,u,v,e);src.push([u*iw,v*ih]);dst.push([pad+z[0]*iw,pad+z[1]*ih])}c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let k=j*(nx+1)+i;for(let ix of [[k,k+1,k+nx+1],[k+1,k+nx+2,k+nx+1]]){let [a,b,d]=ix.map(i=>src[i]),[A,B,D]=ix.map(i=>dst[i]),m=affine(a,b,d,A,B,D);if(!m)continue;let cx=(A[0]+B[0]+D[0])/3,cy=(A[1]+B[1]+D[1])/3;c.save();c.beginPath();[A,B,D].forEach((p,i)=>{let x=p[0]-cx,y=p[1]-cy,len=Math.hypot(x,y)||1,xx=p[0]+x/len*.65,yy=p[1]+y/len*.65;i?c.lineTo(xx,yy):c.moveTo(xx,yy)});c.closePath();c.clip();c.transform(...m);c.drawImage(img,0,0,iw,ih);c.restore()}}}
return {rigs,envelope,vertex,affine,paint}
})();
