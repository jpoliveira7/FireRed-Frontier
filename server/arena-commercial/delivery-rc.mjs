// Release candidate: a separate deployment gate, off by default. Never accepts client approvals.
import {evaluateLaunch} from '../../pokemon-arena/ads/commercial-launch-v7314.mjs';
import {normalizePolicy} from './server.mjs';
const off=()=>({enabled:false,sponsor:null});
export async function resolveDelivery({store,authorized=false,clock=Date.now}={}){
 if(authorized!==true||!store)return off();
 try{
  const state=await store.read();
  const policy=normalizePolicy(state.policy);
  const now=clock();
  const result=evaluateLaunch(policy,now);
  if(!result.ready)return off();
  const s=result.sponsor, campaign=policy.campaigns.find(c=>c.id===s.id);
  if(!campaign)return off();
  return {enabled:true,sponsor:s,expiresAt:campaign.end};
 }catch{return off()}
}
export function gameOrigin(value){
 try{const u=new URL(value);return u.protocol==='https:'&&u.origin===value&&!u.username&&!u.password?u.origin:null}catch{return null}
}
