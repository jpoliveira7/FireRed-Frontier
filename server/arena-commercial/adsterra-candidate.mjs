// Candidate server-side configuration only. No browser mounting or network calls.
// This must be called with trusted server-side records, never client-supplied approvals.
// Before release: provider confirmation, verified consent and audience controls, isolated iframe QA, and actual delivery endpoint.
const config=Object.freeze({
  "320x50": {
    "key": "dc623ad6623dedda7db5d1a7fa93d3c4",
    "width": 320,
    "height": 50
  },
  "300x250": {
    "key": "2363e054fb37956ff371dcd9a1396120",
    "width": 300,
    "height": 250
  }
});
export function eligibleAdsterra({policy,approval,slot,now=Date.now()}={}){
 if(!policy||policy.schema!==1||policy.mode!=='commercial'||policy.emergencyStop!==false)return false;
 // The operator may explicitly request an untested release of the isolated, opt-in Adsterra area only. This is not a QA, privacy, contract or audience approval; direct campaigns retain their original gates.
 if(!policy.rightsApproved||!policy.releaseApproved)return false;
 if(!approval||approval.provider!=='Adsterra'||approval.enabled!==true||approval.inventoryApproved!==true||!Number.isSafeInteger(approval.expiresAt)||!Number.isSafeInteger(now)||approval.expiresAt<=now)return false;
 const standard=['contractApproved','privacyApproved','audienceApproved','qaApproved'].every(k=>policy[k]===true)&&approval.sandboxApproved===true&&approval.consentFlowApproved===true;
 if(!standard&&approval.operatorOptInRelease!==true)return false;
 return typeof slot==='string'&&Object.prototype.hasOwnProperty.call(config,slot);
}
export function makeBannerSpec(input){
 if(!eligibleAdsterra(input))return null;
 const x=config[input.slot];
 return {provider:'Adsterra',placement:input.slot,width:x.width,height:x.height,scriptUrl:'https://bauval.org/22/'+x.key,options:{key:x.key,format:'iframe',height:x.height,width:x.width,params:{}}};
}

const disabled=()=>({enabled:false,banners:[]});
export async function resolveAdsterra({store,authorized=false,approval=null,clock=Date.now}={}){
 if(!store||authorized!==true)return disabled();
 try{
  const {policy}=await store.read(),now=clock();
  const banners=['320x50','300x250'].map(slot=>makeBannerSpec({policy,approval,slot,now})).filter(Boolean);
  return banners.length?{enabled:true,banners,expiresAt:Math.min(approval.expiresAt,now+60000)}:disabled();
 }catch{return disabled()}
}
