// Single-instance Node.js reference backend. No live ad delivery in this preview.
import {createServer} from 'node:http';
import {timingSafeEqual,createHash,randomUUID} from 'node:crypto';
import {readFile,writeFile,rename,unlink,mkdir} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {evaluateLaunch,RELEASE_POLICY} from '../../pokemon-arena/ads/commercial-launch-v7314.mjs';
import {selectSponsor} from '../../pokemon-arena/ads/direct-sponsors-v7310.mjs';
const approvals=['rightsApproved','contractApproved','privacyApproved','audienceApproved','qaApproved','releaseApproved'];
const validInt=n=>Number.isSafeInteger(n)&&n>=0;
const digest=s=>createHash('sha256').update(s).digest();
export function normalizePolicy(p){
 if(!p||p.schema!==1||!['disabled','commercial'].includes(p.mode)||typeof p.emergencyStop!=='boolean'||!approvals.every(k=>typeof p[k]==='boolean')||!Array.isArray(p.allowedHosts)||p.allowedHosts.length>100||!Array.isArray(p.campaigns)||p.campaigns.length>500)throw Error('invalid-policy');
 const allowedHosts=Array.from(p.allowedHosts,h=>{if(typeof h!=='string'||h.length>253||!/^([a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$/.test(h)||h.endsWith('.local')||h.endsWith('.localhost'))throw Error('invalid-host');return h});
 const campaigns=Array.from(p.campaigns,c=>{
  if(!c||!validInt(c.start)||!validInt(c.end)||c.end<=c.start)throw Error('invalid-campaign');
  const match=selectSponsor({enabled:true,rightsApproved:true,contractApproved:true,allowedHosts,campaigns:[c]},c.start);
  if(!match)throw Error('invalid-campaign');
  return {...match,start:c.start,end:c.end};
 });
 if(new Set(campaigns.map(c=>c.id)).size!==campaigns.length)throw Error('duplicate-campaign');
 return {schema:1,mode:p.mode,emergencyStop:p.emergencyStop,...Object.fromEntries(approvals.map(k=>[k,p[k]])),allowedHosts:[...new Set(allowedHosts)],campaigns};
}
const disabled=()=>({revision:0,policy:normalizePolicy(RELEASE_POLICY),history:[]});
const normalizeHistory=h=>{if(h===undefined)return [];if(!Array.isArray(h)||h.length>200)throw Error('invalid-history');return h.map(e=>{if(!e||!validInt(e.revision)||!validInt(e.at)||!['policy-update','emergency-stop','recovery-stop'].includes(e.action))throw Error('invalid-history');return {revision:e.revision,at:e.at,action:e.action}})};
function record(old,policy,action){if(!Number.isSafeInteger(old.revision+1))throw Error('revision-overflow');const revision=old.revision+1;return {revision,policy:normalizePolicy(policy),history:[...old.history,{revision,at:Date.now(),action}].slice(-200)}}
export function createFileStore(file){
 file=resolve(file);let pending=Promise.resolve();
 async function load(){try{const x=JSON.parse(await readFile(file,'utf8'));if(!validInt(x.revision))throw Error('invalid-revision');return {revision:x.revision,policy:normalizePolicy(x.policy),history:normalizeHistory(x.history)}}catch(e){if(e.code==='ENOENT')return disabled();throw e}}
 function exclusive(fn){const job=pending.then(fn);pending=job.catch(()=>{});return job}
 async function save(x){await mkdir(dirname(file),{recursive:true,mode:0o700});const tmp=file+'.'+randomUUID()+'.tmp';try{await writeFile(tmp,JSON.stringify(x),{mode:0o600,flag:'wx'});await rename(tmp,file)}finally{await unlink(tmp).catch(()=>{})}}
 return {read:()=>exclusive(load),change:(revision,mutate)=>exclusive(async()=>{const old=await load();if(revision!==old.revision)throw Object.assign(Error('revision-conflict'),{status:409});const next=record(old,mutate(old.policy),'policy-update');await save(next);return next}),stop:()=>exclusive(async()=>{let old,action='emergency-stop';try{old=await load()}catch{old=disabled();action='recovery-stop'}const next=record(old,{...old.policy,mode:'disabled',emergencyStop:true},action);await save(next);return next})};
}
const MAX_BODY=512*1024;
async function body(req){if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))throw Object.assign(Error('json-required'),{status:415});let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>MAX_BODY){throw Object.assign(Error('body-too-large'),{status:413})}chunks.push(chunk)}try{return JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{throw Object.assign(Error('invalid-json'),{status:400})}}
function send(res,status,value){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store, max-age=0','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'",'Referrer-Policy':'no-referrer'});res.end(JSON.stringify(value))}
export function createCommercialServer({store,token,clock=Date.now}={}){
 if(!store||typeof token!=='string'||token.length<32||token.length>512)throw Error('strong-admin-token-required');
 const expected=digest('Bearer '+token);
 const auth=req=>typeof req.headers.authorization==='string'&&timingSafeEqual(digest(req.headers.authorization),expected);
 const server=createServer(async(req,res)=>{
  const path=req.url,method=req.method;
  if(path==='/api/sponsor'&&method==='GET')return send(res,200,{enabled:false,sponsor:null,reason:'preview-only'});
  if(!['/api/admin/policy','/api/admin/stop','/api/admin/history','/api/admin/health'].includes(path))return send(res,404,{error:'not-found'});
  if(!auth(req))return send(res,401,{error:'unauthorized'});
  if(req.headers.origin)return send(res,403,{error:'browser-origin-not-allowed'});
  try{
   if(path==='/api/admin/history'&&method==='GET'){const state=await store.read();return send(res,200,{revision:state.revision,events:state.history.slice().reverse()})}
   if(path==='/api/admin/health'&&method==='GET'){const state=await store.read();return send(res,200,{status:'ok',revision:state.revision,emergencyStop:state.policy.emergencyStop,deliveryEnabled:false})}
   if(path==='/api/admin/stop'&&method==='POST'){const state=await store.stop();return send(res,200,{revision:state.revision,emergencyStop:true,enabled:false})}
   if(path==='/api/admin/policy'&&method==='GET'){const state=await store.read();return send(res,200,{...state,evaluation:evaluateLaunch(state.policy,clock()),deliveryEnabled:false})}
   if(path==='/api/admin/policy'&&method==='PUT'){const input=await body(req);if(!input||!validInt(input.revision))throw Object.assign(Error('invalid-revision'),{status:400});let policy;try{policy=normalizePolicy(input.policy)}catch{throw Object.assign(Error('invalid-policy'),{status:400})}const state=await store.change(input.revision,()=>policy);return send(res,200,{...state,evaluation:evaluateLaunch(state.policy,clock()),deliveryEnabled:false})}
   return send(res,405,{error:'method-not-allowed'});
  }catch(e){if(!res.headersSent)send(res,e.status||503,{error:e.status?e.message:'state-unavailable'});else res.end()}
 });
 server.requestTimeout=15000;server.headersTimeout=10000;server.maxHeadersCount=32;
 return server;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const token=process.env.ARENA_ADMIN_TOKEN,file=process.env.ARENA_POLICY_FILE,db=process.env.ARENA_SQLITE_FILE;
 if(!file&&!db)throw Error('Private ARENA_SQLITE_FILE or ARENA_POLICY_FILE required');
 const store=db?(await import('./sqlite-store.mjs')).createSQLiteStore(db):createFileStore(file);
 const server=createCommercialServer({store,token});
 server.listen(Number(process.env.PORT||8787),'127.0.0.1',()=>console.log('Arena commercial preview listening on loopback'));
}
