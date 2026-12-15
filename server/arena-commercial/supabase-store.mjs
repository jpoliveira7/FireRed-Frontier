// Persistent single-row PostgREST store; credentials are server-side only.
import {normalizePolicy} from './server.mjs';
const conflict=()=>Object.assign(Error('revision-conflict'),{status:409});
const actions=['policy-update','emergency-stop','recovery-stop'];
function normalizeState(row){
 if(!row||!Number.isSafeInteger(row.revision)||row.revision<0||!Array.isArray(row.history)||row.history.length>200)throw Error('invalid-state');
 const history=row.history.map(e=>{if(!e||!Number.isSafeInteger(e.revision)||!Number.isSafeInteger(e.at)||!actions.includes(e.action))throw Error('invalid-history');return {revision:e.revision,at:e.at,action:e.action}});
 return {revision:row.revision,policy:normalizePolicy(row.policy),history};
}
export function createSupabaseStore({url,key,fetcher=fetch}){
 const base=new URL(url);
 if(base.protocol!=='https:'||base.hostname!=='zwjlhjawzzptszuirdqg.supabase.co'||base.username||base.password||base.pathname!=='/'||base.search||base.hash)throw Error('invalid database URL');
 if(typeof key!=='string'||!key.startsWith('sb_secret_')||key.length<24)throw Error('server secret key required');
 async function request(revision,data){
  const u=new URL('/rest/v1/arena_commercial_state_v1',base);u.searchParams.set('id','eq.1');u.searchParams.set('select','revision,policy,history');
  if(revision!==undefined)u.searchParams.set('revision','eq.'+revision);
  const r=await fetcher(u,{method:data?'PATCH':'GET',redirect:'error',headers:{apikey:key,Accept:'application/json',...(data?{'Content-Type':'application/json',Prefer:'return=representation'}:{})},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(10000),cache:'no-store'});
  if(!r.ok)throw Error('database-unavailable');
  const rows=await r.json();if(!Array.isArray(rows)||rows.length>1)throw Error('invalid-db-response');
  if(!rows.length){if(data)throw conflict();throw Error('state-missing')}
  return normalizeState(rows[0]);
 }
 const read=()=>request();
 async function update(old,mutate,action){
  const revision=old.revision+1;if(!Number.isSafeInteger(revision))throw Error('revision-overflow');
  return request(old.revision,{revision,policy:normalizePolicy(mutate(old.policy)),history:[...old.history,{revision,at:Date.now(),action}].slice(-200)});
 }
 return {read,async change(revision,mutate){const old=await read();if(revision!==old.revision)throw conflict();return update(old,mutate,'policy-update')},async stop(){for(let i=0;i<5;i++){try{return await update(await read(),p=>({...p,mode:'disabled',emergencyStop:true}),'emergency-stop')}catch(e){if(e.status!==409||i===4)throw e}}},close(){}};
}
