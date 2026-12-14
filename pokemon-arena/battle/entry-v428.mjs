// Only the visual offset changes. World positions and input timing stay in the simulation.
export function settleBody599(slot,body,mode,dt,reset,phase){
 const step=Number.isFinite(dt)?Math.max(0,Math.min(.1,dt)):0;
 const rest=mode==='idle'||mode==='guard';
 const strike=mode==='attack'||mode==='rush'||mode==='strike';
 const a=slot.blend599??={};
 if(reset||a.mode===undefined){
  a.remaining=0;a.lift=body.lift;a.lean=body.lean;a.roll=body.roll;
 }else if(a.mode!==mode||strike&&a.phase>.68&&phase<.18){
  a.duration=mode==='hit'||mode==='dodge'?.032:rest?.105:.065;
  a.remaining=a.duration;a.x=a.lean;a.z=a.roll;a.y=a.lift;
 }
 a.phase=phase;a.mode=mode;
 if(!step&&!reset){body.lean=a.lean;body.roll=a.roll;body.lift=a.lift;return}
 if(a.remaining>0){
  a.remaining=Math.max(0,a.remaining-step);
  const u=a.remaining/a.duration,w=u*u*(3-2*u);
  body.lean+=(a.x-body.lean)*w;body.roll+=(a.z-body.roll)*w;
  body.lift+=(a.y-body.lift)*w;
 }
 a.lean=body.lean;a.roll=body.roll;a.lift=body.lift;
}
export function beginPose(slot,duelId,frameIndex){
 const reset=slot.duelId!==duelId||slot.lastActiveFrame!==frameIndex-1;
 slot.duelId=duelId;
 slot.lastActiveFrame=frameIndex;
 return reset;
}
