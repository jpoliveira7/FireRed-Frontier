// Release candidate policy. Local preview only; not a server-side authorization boundary.
import {selectSponsor,mountSponsor,DISABLED_CONFIG} from './direct-sponsors-v7310.mjs';
export const RELEASE_POLICY=Object.freeze({
 schema:1,mode:'disabled',emergencyStop:true,rightsApproved:false,contractApproved:false,
 privacyApproved:false,audienceApproved:false,qaApproved:false,releaseApproved:false,
 allowedHosts:Object.freeze([]),campaigns:Object.freeze([])
});
const approvals=['rightsApproved','contractApproved','privacyApproved','audienceApproved','qaApproved','releaseApproved'];
export function evaluateLaunch(policy=RELEASE_POLICY,now=Date.now()){
 const blocked=[];
 if(!policy||policy.schema!==1)return {ready:false,blocked:['invalid-schema'],sponsor:null};
 if(policy.emergencyStop!==false)blocked.push('emergency-stop');
 if(policy.mode!=='commercial')blocked.push('mode-disabled');
 for(const key of approvals)if(policy[key]!==true)blocked.push(key);
 if(!Number.isSafeInteger(now))blocked.push('invalid-clock');
 if(blocked.length)return {ready:false,blocked,sponsor:null};
 const sponsor=selectSponsor({enabled:true,rightsApproved:true,contractApproved:true,allowedHosts:policy.allowedHosts,campaigns:policy.campaigns},now);
 if(!sponsor)return {ready:false,blocked:['no-eligible-campaign'],sponsor:null};
 return {ready:true,blocked:[],sponsor};
}
// Rendering is intentionally disabled in this release candidate, even with synthetic approved data.
export function mountReleasePreview(container,{preview=false}={}){
 return mountSponsor(container,{config:DISABLED_CONFIG,preview:preview===true});
}
