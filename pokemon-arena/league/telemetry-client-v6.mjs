// Optional browser collector. Integrators supply an authenticated Cloud56 request function.
export function createTelemetryClient({request,version,uuid=()=>crypto.randomUUID(),clock=Date.now}){
 if(typeof request!=='function'||typeof version!=='string'||!/^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(version))throw new Error('Invalid telemetry configuration');
 let enabled=false,consentKnown=false,session=null,started=0,queue=[],epoch=0,inflight=null;
 const clear=()=>{epoch++;enabled=false;consentKnown=false;session=null;started=0;queue=[];inflight=null};
 async function loadConsent(){
  clear();const current=epoch;
  try{const r=await request('/api/telemetry/consent',{method:'GET'});if(current===epoch&&typeof r?.enabled==='boolean'){consentKnown=true;enabled=r.enabled}}catch{}
  return enabled;
 }
 async function setConsent(value){
  if(typeof value!=='boolean')return false;
  clear();const current=epoch;
  try{const r=await request('/api/telemetry/consent',{method:'POST',body:{enabled:value}});if(current===epoch&&r?.enabled===value){consentKnown=true;enabled=value;return true}}catch{}
  return false;
 }
 function push(name,fields={}){
  if(!enabled||!session||queue.length>=50)return false;
  queue.push({id:uuid(),session,version,name,...fields});return true;
 }
 function startSession(){if(!enabled||session)return false;session=uuid();started=clock();return push('session_start')}
 function endSession(){if(!session)return false;const result=push('session_end',{durationMs:Math.min(14400000,Math.max(0,Math.round(clock()-started)))});session=null;started=0;return result}
 function battle(mode,outcome,durationMs){if(!['campaign','pve','training','infinite','challenge','event','other'].includes(mode)||!['win','loss','draw','quit'].includes(outcome))return false;return push('battle_end',{detail:mode,outcome,...(Number.isInteger(durationMs)&&durationMs>=0&&durationMs<=14400000?{durationMs}:{})})}
 function summon(rarity){return ['common','uncommon','rare','epic','legendary','mythic','other','r','sr','ssr','lr','legend'].includes(rarity)&&push('summon_result',{outcome:rarity})}
 function step(detail){return ['start','tutorial','first_battle','first_summon','complete'].includes(detail)&&push('onboarding_step',{detail})}
 async function flush(){
  if(!enabled||!queue.length)return false;
  if(inflight)return inflight;
  const current=epoch,batch=queue.slice(0,10);
  const job=(async()=>{try{const r=await request('/api/telemetry/events',{method:'POST',body:{events:batch}});if(current!==epoch)return false;if(!Number.isInteger(r?.accepted)||r.accepted<0||r.accepted>batch.length)return false;queue=queue.slice(batch.length);return true}catch{return false}})();
  inflight=job;try{return await job}finally{if(inflight===job)inflight=null}
 }
 return {loadConsent,setConsent,startSession,endSession,battle,summon,step,flush,clear,get consentKnown(){return consentKnown},get enabled(){return enabled},get pending(){return queue.length}};
}
