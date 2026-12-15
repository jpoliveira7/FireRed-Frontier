// Unwired provider adapter. Does not load GPT, transmit identifiers or modify wallet.
// Caller must supply already-authorized GPT instance and an explicit per-attempt opt-in.
// Browser events are UX hints only; never use them as a reward receipt.
export function createRewardedProvider({getAuthorization=()=>null,getTag=()=>null,timeoutMs=45000}={}){
 let active=null;
 const validUnit=s=>typeof s==='string'&&/^\/[0-9]+\/[A-Za-z0-9_/-]+$/.test(s);
 function authorized(unit){
  try{const a=getAuthorization();return a?.enabled===true&&a?.rightsApproved===true&&a?.providerApproved===true&&a?.adultEligible===true&&a?.cmpAllowsRequest===true&&a?.ssvConfigured===true&&a?.adUnit===unit}catch{return false}
 }
 function request({adUnit,optIn=false}={}){
  if(active)return Promise.resolve({status:'busy',clientGrant:false});
  if(!optIn||!validUnit(adUnit)||!authorized(adUnit))return Promise.resolve({status:'blocked',clientGrant:false});
  let tag;try{tag=getTag()}catch{return Promise.resolve({status:'unavailable',clientGrant:false})}
  if(!tag?.cmd?.push)return Promise.resolve({status:'unavailable',clientGrant:false});
  return new Promise(resolve=>{
   let slot=null,service=null,timer=null,done=false,shown=false,clientGrant=false;
   const handlers={};
   function finish(status){
    if(done)return;done=true;clearTimeout(timer);
    for(const [name,fn] of Object.entries(handlers)){try{service?.removeEventListener(name,fn)}catch{}}
    if(slot){try{tag.destroySlots([slot])}catch{}}
    active=null;resolve({status,clientGrant:status==='closed'&&clientGrant});
   }
   active={cancel:()=>finish('cancelled')};
   timer=setTimeout(()=>finish('timeout'),timeoutMs);
   try{tag.cmd.push(()=>{
    if(done)return;
    if(!authorized(adUnit)){finish('blocked');return}
    try{
     service=tag.pubads();slot=tag.defineOutOfPageSlot(adUnit,tag.enums.OutOfPageFormat.REWARDED);
     if(!slot){finish('unsupported');return}
     slot.addService(service);
     const ours=e=>!done&&e?.slot===slot;
     handlers.rewardedSlotReady=e=>{
      if(!ours(e)||shown)return;
      if(!authorized(adUnit)){finish('blocked');return}
      try{shown=e.makeRewardedVisible()===true;if(!shown)finish('unavailable')}catch{finish('error')}
     };
     handlers.rewardedSlotGranted=e=>{if(ours(e)&&shown&&authorized(adUnit))clientGrant=true};
     handlers.rewardedSlotClosed=e=>{if(ours(e))finish(authorized(adUnit)?'closed':'blocked')};
     handlers.slotRenderEnded=e=>{if(ours(e)&&e.isEmpty&&!shown)finish('unavailable')};
     for(const [name,fn] of Object.entries(handlers))service.addEventListener(name,fn);
     tag.enableServices();tag.display(slot);
    }catch{finish('error')}
   })}catch{finish('error')}
  });
 }
 return Object.freeze({request,cancel:()=>active?.cancel()});
}
