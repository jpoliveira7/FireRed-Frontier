// Server-only sandbox adapter. No commercial SDK, HTTP route or live wallet.
import {createHmac,timingSafeEqual} from 'node:crypto';
import {openSponsorLedger} from './sponsor-ledger-v736.mjs';
export const POLICY_VERSION='preview-73.7';
const valid=s=>typeof s==='string'&&s.length>0&&s.length<=120&&/^[A-Za-z0-9._:-]+$/.test(s);
const allowedOffers=new Set(['yen','energy','ball']);
const fields=['attempt','event','account','offer','completedAt','placement'];
const placement='arena-reward-preview';
const validSecret=s=>Buffer.isBuffer(s)&&s.length>=32;
const mac=(secret,body)=>createHmac('sha256',secret).update('arena-sandbox-v737\n').update(body).digest();
// This helper is for a trusted sandbox event producer ONLY. Never expose it to clients.
export function signSandboxEvent(secret,event){
 if(!validSecret(secret))throw new Error('Sandbox signing key must be at least 32 bytes');
 const body=JSON.stringify(event);
 return {body,signature:mac(secret,body).toString('hex')};
}
export function sandboxVerifier({secret,now=Date.now}={}){
 if(!validSecret(secret))return ()=>null;
 const key=Buffer.from(secret);
 return envelope=>{
  if(!envelope||typeof envelope.body!=='string'||Buffer.byteLength(envelope.body)>2048||typeof envelope.signature!=='string'||!/^[a-f0-9]{64}$/.test(envelope.signature))return null;
  if(!timingSafeEqual(mac(key,envelope.body),Buffer.from(envelope.signature,'hex')))return null;
  let p;try{p=JSON.parse(envelope.body)}catch{return null}
  if(!p||Array.isArray(p)||Object.keys(p).length!==fields.length||!fields.every(f=>Object.hasOwn(p,f)))return null;
  if(![p.attempt,p.event,p.account].every(valid)||!allowedOffers.has(p.offer)||p.placement!==placement||!Number.isSafeInteger(p.completedAt))return null;
  const t=now();if(p.completedAt>t||p.completedAt<t-300000)return null;
  return {attempt:p.attempt,event:'sandbox:'+p.event,account:p.account,offer:p.offer,completedAt:p.completedAt};
 };
}
export function openSponsorGateway(path,{mode='off',secret,now=Date.now,getEligibility=()=>null}={}){
 // No path can activate a commercial provider. Eligibility must come from trusted server state,
 // not from browser claims; acknowledgment is not legal advertising consent.
 const enabled=mode==='sandbox'&&validSecret(secret);
 const verify=sandboxVerifier({secret,now});
 function eligible(account){
  if(!enabled||!valid(account))return false;
  try{const p=getEligibility(account);return p?.audience==='adult'&&p?.policyVersion===POLICY_VERSION&&p?.noticeAcknowledged===true&&p?.blocked===false}catch{return false}
 }
 const ledger=openSponsorLedger(path,{now,verifyReceipt:envelope=>{const p=verify(envelope);return p&&eligible(p.account)?p:null}});
 function preference(account,value){if(!valid(account)||typeof value!=='boolean')return false;if(!value)return ledger.preference(account,false);return eligible(account)&&ledger.preference(account,true)}
 function begin(account,offer){return eligible(account)?ledger.begin(account,offer):null}
 function cancel(account,id){return valid(account)&&valid(id)&&ledger.cancel(account,id)}
 function status(account){if(!valid(account))return null;const s=ledger.status(account);return {mode:enabled?'sandbox':'off',eligible:eligible(account),participating:eligible(account)&&s.allowed,used:s.used,policyVersion:POLICY_VERSION,commercialAds:false}}
 return Object.freeze({preference,begin,cancel,status,claim:envelope=>enabled?ledger.claim(envelope):Promise.resolve(false),close:()=>ledger.close()});
}
