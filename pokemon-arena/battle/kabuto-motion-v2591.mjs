// Kabuto #140: the source GLB has no skin, bones or clips. Animate the
// lower lateral vertices only; the shell and eyes retain their original geometry.
const clamp=(v)=>Math.max(0,Math.min(1,v));
const smooth=(v)=>{v=clamp(v);return v*v*(3-2*v)};
export function legWeight(x,y,z){return (1-smooth((y-.18)/.27))*smooth((Math.abs(x)-.19)/.30)}
export function legOffset(x,y,z,phase,move,attack,guard,hit,time){
 const w=legWeight(x,y,z);if(w<.001)return [0,0,0];
 const side=x<0?-1:1,band=Math.max(0,Math.min(3,Math.floor((z+1)*2))),angle=(phase+(band%2)*.5+(side<0?.5:0))*Math.PI*2;
 const gait=Math.sin(angle)*clamp(move),lift=Math.max(0,Math.cos(angle))*clamp(move),idle=Math.sin(time*5+band*1.7+side)*.012;
 return [w*side*(.04*lift-.055*guard+.03*hit),w*(.10*lift+.025*attack+idle),w*(.17*gait+.11*attack*(band<2?1:-.45)-.035*guard)];
}
export function attachKabutoDeform(meshes){
 const parts=[];
 for(const {mesh} of meshes){if(mesh.isSkinnedMesh||!mesh.geometry?.attributes.position)continue;
  const g=mesh.geometry.clone();mesh.geometry=g;g.computeBoundingBox();const p=g.attributes.position,b=g.boundingBox,sy=b.max.y-b.min.y,sx=(b.max.x-b.min.x)/2,sz=(b.max.z-b.min.z)/2;
  // The eye mesh has only 70 vertices and is not part of the locomotion surface.
  if(p.count<200||Math.min(sx,sy,sz)<=0)continue;
  const cx=(b.max.x+b.min.x)/2,cz=(b.max.z+b.min.z)/2,vertices=[];
  for(let i=0;i<p.count;i++){const ox=p.getX(i),oy=p.getY(i),oz=p.getZ(i),x=(ox-cx)/sx,y=(oy-b.min.y)/sy,z=(oz-cz)/sz;if(legWeight(x,y,z)>.001)vertices.push({i,ox,oy,oz,x,y,z})}
  if(vertices.length>=12)parts.push({g,p,vertices,sx,sy,sz});
 }
 if(!parts.length)return null;
 return {parts,age:0,n:0,move:0,attack:0,guard:0,hit:0};
}
export function animateKabuto(d,mode,dt,clock,m){
 if(dt<=0&&!m.reset)return;
 d.age+=dt;const follow=(a,b)=>a+(b-a)*(1-Math.exp(-dt*15));
 d.move=follow(d.move,clamp(clock.move||0));
 d.attack=follow(d.attack,['attack','rush','wind'].includes(mode)?Math.sin(Math.PI*clamp(m.ap||0)):0);
 d.guard=follow(d.guard,mode==='guard'||mode==='charge'?1:0);
 d.hit=follow(d.hit,mode==='hit'?Math.sin(Math.PI*clamp(m.hitProgress||0)):0);
 for(const {g,p,vertices,sx,sy,sz} of d.parts){for(const v of vertices){const [x,y,z]=legOffset(v.x,v.y,v.z,clock.phase||0,d.move,d.attack,d.guard,d.hit,d.age);p.setXYZ(v.i,v.ox+x*sx,v.oy+y*sy,v.oz+z*sz)}p.needsUpdate=true;if(d.n%3===0)g.computeVertexNormals()}
 d.n++;
}
