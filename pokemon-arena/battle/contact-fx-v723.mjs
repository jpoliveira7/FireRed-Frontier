// Directional contact effects, exclusively from confirmed simulation events.
const cap=(x,a,b)=>Math.max(a,Math.min(b,Number.isFinite(x)?x:a));
const profiles=Object.freeze({
 fire:[1.2,1.35,.8],water:[1.4,.85,1.15],grass:[.9,1.1,.85],electric:[1.1,1.4,.65],
 ice:[1.15,.85,.85],rock:[.9,.75,1.25],ground:[1.35,.4,1.3],fighting:[1.05,.75,1.35],
 psychic:[1.35,1.15,.65],ghost:[.9,1.45,.65],steel:[1.05,.8,1.1],dragon:[1.3,1.25,1.1],
 poison:[.8,.65,.9],bug:[1.05,1.05,.7],fairy:[1.15,1.35,.65],normal:[1,.8,1],
 dark:[1.1,1,.85],flying:[1.5,1.05,.7]
});
export function contactFX723(f,{height=1,width=1,low=false,reduced=false}={}){
 const particles=[],rings=[];
 if(reduced||!f?.actual||f.blocked||f.evade715||f.clash715||![f.x,f.z,f.t,f.loss].every(Number.isFinite)||f.loss<=0||f.t<0)return {particles,rings};
 const superHit=f.kind==='super',duration=superHit?.54:.38,u=f.t/duration;
 if(u>=1)return {particles,rings};
 const [spread,lift,weight]=Object.hasOwn(profiles,f.type)?profiles[f.type]:profiles.normal;
 const ratio=cap(f.loss/Math.max(1,f.maxHP||100),0,1),force=cap(.56+Math.sqrt(ratio)*1.5+(superHit?.35:0),.56,1.65);
 const size=cap(Math.sqrt(cap(height,.08,8)*cap(width,.08,8))*.65,.22,1.8);
 const dx=f.x-f.fromX,dz=f.z-f.fromZ,dir=Number.isFinite(dx+dz)&&Math.hypot(dx,dz)>.001?Math.atan2(dz,dx):0;
 const n=low?4:superHit?10:7,fade=(1-u)**1.5;
 for(let i=0;i<n;i++){
  const q=dir+(i/(n-1)-.5)*Math.PI*1.4, dust=i%3===0,dist=size*force*(.16+u*spread*(.7+.3*(i%3)));
  const y=dust?.045+Math.sin(Math.PI*u)*.12*size:Math.max(.055,cap(height,.08,8)*.40+size*lift*(u*1.35-u*u*1.1)*(1+i%3*.15));
  const r=size*force*(dust?.095:.055)*fade;
  particles.push({x:f.x+Math.cos(q)*dist,y,z:f.z+Math.sin(q)*dist,size:r,stretch:dust?.55:weight*1.55,dust,alpha:fade*(dust?.4:.8)});
 }
 if(superHit||f.melee||ratio>=.12){
  const n=low?6:12,r=size*force*(.18+u*1.45),alpha=fade*.6;
  for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
   const pt=q=>[f.x+Math.cos(q)*r,.055,f.z+Math.sin(q)*r];
   rings.push({a:pt(a),b:pt(b),alpha});
  }
 }
 return {particles,rings};
}
