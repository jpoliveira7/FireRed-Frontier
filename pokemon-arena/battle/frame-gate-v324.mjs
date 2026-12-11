// Keep a single pending frame and never schedule rendering in a hidden document.
export function createFrameGate(requestFrame,cancelFrame,isVisible,draw){
 let pending=null;
 function request(){
  if(pending!==null||!isVisible())return;
  pending=requestFrame(ts=>{pending=null;if(isVisible())draw(ts)});
 }
 function cancel(){if(pending!==null){cancelFrame(pending);pending=null}}
 return {request,cancel};
}
