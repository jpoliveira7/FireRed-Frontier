// Distance along the shot, measured backwards from its leading edge.
export function flightHeight(origin,target,shot,height,targetHeight){
 const start=Math.max(.30,(Number.isFinite(height)?height:1.4)*.58);
 const end=Math.max(.16,(Number.isFinite(targetHeight)?targetHeight:1.4)*.52);
 const distance=Math.hypot(target.x-origin.x,target.z-origin.z);
 if(!(distance>.001))return ()=>start;
 const travelled=Math.hypot(shot.x-origin.x,shot.z-origin.z);
 return behind=>start+(end-start)*Math.max(0,Math.min(1,(travelled-behind)/distance));
}
