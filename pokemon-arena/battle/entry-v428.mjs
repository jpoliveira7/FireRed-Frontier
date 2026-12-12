export function beginPose(slot,duelId,frameIndex){
 const reset=slot.duelId!==duelId||slot.lastActiveFrame!==frameIndex-1;
 slot.duelId=duelId;
 slot.lastActiveFrame=frameIndex;
 return reset;
}
