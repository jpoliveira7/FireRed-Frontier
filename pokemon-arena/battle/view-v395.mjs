// Distance to a finite sight segment, including an obstacle that contains the camera.
export function blocksSight395(camera,subject,center,radius){
 const dx=subject[0]-camera[0],dy=subject[1]-camera[1],dz=subject[2]-camera[2],
 x=center[0]-camera[0],y=center[1]-camera[1],z=center[2]-camera[2],s=dx*dx+dy*dy+dz*dz;
 if(s<1e-6)return false;
 const u=Math.max(0,Math.min(1,(dx*x+dy*y+dz*z)/s));
 return (x-dx*u)**2+(y-dy*u)**2+(z-dz*u)**2<radius*radius;
}
export function reaction395(t,kind){
 if(!Number.isFinite(t)||t<0||t>.34)return 0;
 const u=t<.055?t/.055:Math.max(0,1-(t-.055)/.285),peak=u*u*(3-2*u);
 return (kind==='super'?.63:kind==='rush'||kind==='basic'?.43:.34)*peak*peak;
}
export function height395(h){return Math.max(.55,Math.min(2.65,Number.isFinite(h)?h:1.45))}
