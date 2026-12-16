const URL=Deno.env.get("SUPABASE_URL")!, KEY=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, ANON=Deno.env.get("SUPABASE_ANON_KEY")!;
const headers={"Content-Type":"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
const response=(n:number,v:unknown)=>new Response(JSON.stringify(v),{status:n,headers});
const fail=(s:string)=>{throw new Error(s)};
const call=async(path:string,token=KEY,api=KEY,extra:Record<string,string>={})=>{const r=await fetch(URL+path,{headers:{apikey:api,Authorization:"Bearer "+token,...extra},signal:AbortSignal.timeout(10000),redirect:"error"});if(!r.ok)fail("upstream "+r.status);return {data:await r.json(),headers:r.headers}};
const LIMIT=10000;
async function table(name:string,query:string){const rows:any[]=[];let total:number|null=null;for(let i=0;i<LIMIT;i+=1000){const r=await call("/rest/v1/"+name+"?"+query,KEY,KEY,{Range:i+"-"+(i+999),Prefer:"count=exact","Range-Unit":"items"});const m=r.headers.get("content-range")?.match(/\/(\d+)$/);if(m)total=Number(m[1]);if(!Array.isArray(r.data))fail("invalid response");rows.push(...r.data);if(r.data.length<1000||total!==null&&rows.length>=total)break;}return {rows,total:total??rows.length,partial:total===null?rows.length>=LIMIT:total>rows.length}}
async function accounts(){const rows:any[]=[];let total:number|null=null;for(let page=1;page<=10;page++){const r=await call("/auth/v1/admin/users?page="+page+"&per_page=1000");const a=r.data.users;if(!Array.isArray(a))fail("invalid users");rows.push(...a);if(Number.isInteger(r.data.total))total=r.data.total;const h=r.headers.get("x-total-count");if(h&&/^\d+$/.test(h))total=Number(h);if(a.length<1000||total!==null&&rows.length>=total)break;}return {rows,total:total??rows.length,partial:total===null?rows.length>=LIMIT:total>rows.length}}
const sum=(rows:any[],key:string)=>rows.reduce((s,r)=>s+Number(r[key]||0),0);
const mask=(s:string)=>{if(!s)return "—";const i=s.indexOf("@");return i<1?"—":s.slice(0,1)+"•••"+s.slice(i)};

const uuid=(x:any)=>typeof x==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const validDay=(x:any)=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x+"T00:00:00Z"))&&new Date(x+"T00:00:00Z").toISOString().slice(0,10)===x;
async function businessMutation(body:any,user:any){
 const action=body.action;
 if(!uuid(body.id))return response(400,{error:"Identificador inválido"});
 const url=new URL(URL+"/rest/v1/arena_command_business_v1");
 const h={apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json",Prefer:"return=representation"};
 if(action==="business_archive"){
  url.searchParams.set("id","eq."+body.id);url.searchParams.set("archived_at","is.null");
  const res=await fetch(url,{method:"PATCH",headers:h,body:JSON.stringify({archived_at:new Date().toISOString(),archived_by:user.id}),signal:AbortSignal.timeout(10000)});
  if(!res.ok)return response(503,{error:"Não foi possível arquivar"});
  const rows=await res.json();return rows.length?response(200,{ok:true}):response(409,{error:"Registo já arquivado ou inexistente"});
 }
 const kind=body.kind,title=typeof body.title==="string"?body.title.trim():"",amount=body.amount_cents,start=body.start_date,end=body.end_date??null,category=body.category;
 if(!["expense","campaign"].includes(kind)||title.length<1||title.length>120||!Number.isInteger(amount)||amount<0||amount>100000000||!validDay(start))return response(400,{error:"Dados inválidos"});
 if(kind==="expense"&&(amount===0||end!==null||!["hosting","software","marketing","other"].includes(category)||start>new Date().toISOString().slice(0,10)))return response(400,{error:"Despesa inválida"});
 if(kind==="campaign"&&(category!=="sponsor"||!validDay(end)||end<start))return response(400,{error:"Datas de campanha inválidas"});
 const record={id:body.id,kind,title,category,amount_cents:amount,currency:"EUR",start_date:start,end_date:end,created_by:user.id};
 const res=await fetch(url,{method:"POST",headers:h,body:JSON.stringify(record),signal:AbortSignal.timeout(10000)});
 if(res.status===409)return response(409,{error:"Registo já existente. Atualize antes de repetir."});
 if(!res.ok)return response(503,{error:"Não foi possível guardar"});
 return response(201,{ok:true});
}
async function reconcile(body:any){
 if(!uuid(body.id))return response(400,{error:"Encomenda inválida"});
 const key=Deno.env.get("ARENA_STRIPE_REPORTING_KEY")||"";
 if(!key.startsWith("rk_live_"))return response(409,{error:"Stripe: chave restrita de produção ainda não configurada."});
 const q="select=id,provider_session_id,price_cents,currency,status&id=eq."+encodeURIComponent(body.id);
 const order=(await call("/rest/v1/arena_resource_orders_v1?"+q)).data[0];
 if(!order)return response(404,{error:"Encomenda inexistente"});
 const sid=order.provider_session_id;
 if(typeof sid!=="string"||!/^cs_live_[A-Za-z0-9_]+$/.test(sid))return response(409,{error:"Sem sessão Stripe de produção associada"});
 const u=new URL("https://api.stripe.com/v1/checkout/sessions/"+sid);
 u.searchParams.append("expand[]","payment_intent.latest_charge.balance_transaction");
 const res=await fetch(u,{headers:{Authorization:"Bearer "+key},signal:AbortSignal.timeout(10000),redirect:"error"});
 if(!res.ok)return response(503,{error:"Não foi possível confirmar a encomenda no Stripe"});
 const x=await res.json(),charge=x.payment_intent?.latest_charge,bt=charge?.balance_transaction;
 if(x.id!==sid||x.livemode!==true||x.currency!==order.currency||x.amount_total!==order.price_cents)return response(409,{error:"Divergência de moeda, montante ou ambiente"});
 const eur=bt?.currency==="eur"&&order.currency==="eur";
 return response(200,{ok:true,paymentStatus:x.payment_status,orderStatus:order.status,amount:x.amount_total,currency:x.currency,refunded:typeof charge?.amount_refunded==="number"?charge.amount_refunded:null,fee:eur&&typeof bt.fee==="number"?bt.fee:null,net:eur&&typeof bt.net==="number"?bt.net:null,settlementCurrency:bt?.currency??null});
}


async function liveopsMutation(body:any,user:any){
 if(!uuid(body.id))return response(400,{error:"Identificador inválido"});
 const url=new URL(URL+"/rest/v1/arena_command_liveops_v1");
 const h={apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json",Prefer:"return=representation"};
 if(body.action==="liveops_create"){
  const kind=body.kind,title=typeof body.title==="string"?body.title.trim():"",starts_on=body.starts_on,ends_on=body.ends_on;
  if(!["event","reward","promo","config","notification"].includes(kind)||!title||title.length>120||!validDay(starts_on)||!validDay(ends_on)||ends_on<starts_on)return response(400,{error:"Dados ou datas inválidos"});
  const p=body.payload||{};let payload:any={};
  if(kind==="event"){if(!["campaign","challenge","summon","community"].includes(p.type))return response(400,{error:"Tipo de evento inválido"});payload={type:p.type}}
  if(kind==="reward"||kind==="promo"){
   if(!["crystals","credits","balls","energy"].includes(p.resource)||!Number.isInteger(p.quantity)||p.quantity<1||p.quantity>100000||!Number.isInteger(p.limit)||p.limit<1||p.limit>100000)return response(400,{error:"Recompensa ou limite inválido"});
   payload={resource:p.resource,quantity:p.quantity,limit:p.limit};
   if(kind==="promo"){if(typeof p.code!=="string"||!/^[A-Z0-9_-]{4,24}$/.test(p.code))return response(400,{error:"Código inválido"});payload.code=p.code}
  }
  if(kind==="config"){if(!["daily_bonus_enabled","event_banner_enabled","maintenance_notice"].includes(p.key)||typeof p.value!=="boolean")return response(400,{error:"Configuração inválida"});payload={key:p.key,value:p.value}}
  if(kind==="notification"){
   if(!["all","observed7","observed30","not_observed30"].includes(p.segment)||!["in_game","push","email"].includes(p.channel)||typeof p.message!=="string"||!p.message.trim()||p.message.trim().length>300)return response(400,{error:"Notificação inválida"});
   payload={segment:p.segment,channel:p.channel,message:p.message.trim(),delivery:"not_connected"};
  }
  const rec={id:body.id,kind,title,starts_on,ends_on,payload,created_by:user.id,history:[{revision:1,action:"create",at:new Date().toISOString(),actor:user.id}]};
  const res=await fetch(url,{method:"POST",headers:h,body:JSON.stringify(rec),signal:AbortSignal.timeout(10000)});
  if(res.status===409)return response(409,{error:"Identificador ou código já existente"});
  return res.ok?response(201,{ok:true}):response(503,{error:"Não foi possível guardar"});
 }
 if(!Number.isInteger(body.revision)||body.revision<1||body.revision>=1000000||!["reviewed","draft","archived"].includes(body.state))return response(400,{error:"Revisão ou estado inválido"});
 url.searchParams.set("id","eq."+body.id);url.searchParams.set("revision","eq."+body.revision);
 const old=(await call(url.pathname+url.search)).data[0];
 if(!old)return response(409,{error:"Registo alterado. Atualize a página."});
 const transitions:Record<string,string[]>={draft:["reviewed","archived"],reviewed:["draft","archived"],archived:["draft"]};
 if(!transitions[old.state]?.includes(body.state))return response(409,{error:"Transição inválida"});
 const revision=old.revision+1,at=new Date().toISOString();
 const res=await fetch(url,{method:"PATCH",headers:h,body:JSON.stringify({state:body.state,revision,updated_at:at,history:[...old.history,{revision,action:body.state,at,actor:user.id}].slice(-100)}),signal:AbortSignal.timeout(10000)});
 if(res.status===409)return response(409,{error:"Código em utilização ou revisão alterada"});
 if(!res.ok)return response(503,{error:"Não foi possível alterar"});
 return (await res.json()).length?response(200,{ok:true}):response(409,{error:"Conflito de revisão"});
}

Deno.serve(async(req)=>{
 if(req.method!=="POST")return response(405,{error:"Método inválido"});
 try{
 const auth=req.headers.get("Authorization")||"";
 if(!auth.startsWith("Bearer ")||auth.length>8192)return response(401,{error:"Sessão necessária"});
 const verify=await fetch(URL+"/auth/v1/user",{headers:{apikey:ANON,Authorization:auth},signal:AbortSignal.timeout(10000),redirect:"error"});
 if(!verify.ok)return response(verify.status===401||verify.status===403?401:503,{error:verify.status===401||verify.status===403?"Sessão inválida":"Autenticação indisponível"});
 const user=await verify.json();
 if(user.app_metadata?.arena_command_admin!==true||!user.email_confirmed_at)return response(403,{error:"Conta sem permissão administrativa"});
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get("content-type")||""))return response(415,{error:"JSON necessário"});
 const reader=req.body?.getReader();let size=0;const chunks:Uint8Array[]=[];
 if(reader)try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>16384){await reader.cancel();return response(413,{error:"Pedido demasiado grande"})}chunks.push(value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength}
 let body:any;try{body=JSON.parse(new TextDecoder().decode(bytes));if(!body||typeof body!=="object"||Array.isArray(body))throw Error()}catch{return response(400,{error:"JSON inválido"})};const auditedActions=new Set(["verify","business_create","business_archive","stripe_reconcile","liveops_create","liveops_state","review_add","ad_report_add","ad_report_correct"]);
 const audit=async(r:Response)=>{
  if(!auditedActions.has(body.action))return r;
  try{const saved=await fetch(URL+"/rest/v1/arena_command_security_events_v1",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify({actor:user.id,action:body.action,status:r.status}),signal:AbortSignal.timeout(3000),redirect:"error"});if(!saved.ok)throw Error("audit write unavailable");}
  catch{console.error("command security audit unavailable");const h=new Headers(r.headers);h.set("X-Command-Audit","unavailable");return new Response(r.body,{status:r.status,headers:h});}
  return r;
 };
 if(body.action==="verify")return await audit(response(200,{authorized:true}));
 if(["business_create","business_archive"].includes(body.action))return await audit(await businessMutation(body,user));
 if(body.action==="review_add"){
  if(!uuid(body.id)||!Number.isInteger(body.uid)||body.uid<1||body.uid>2147483647||!["review","resolved"].includes(body.decision)||!["support","conduct","integrity","other"].includes(body.category))return response(400,{error:"Registo inválido"});
  const r=await fetch(URL+"/rest/v1/rpc/arena_command_review_add_v1",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify({p_id:body.id,p_uid:body.uid,p_actor:user.id,p_decision:body.decision,p_category:body.category}),signal:AbortSignal.timeout(10000),redirect:"error"});
  if(!r.ok)return response(503,{error:"Auditoria indisponível"});
  return await audit(await r.json()===true?response(200,{ok:true}):response(409,{error:"Conta inexistente ou registo em conflito"}));
 }
 if(body.action==="ad_report_correct"){
 const int=(v:any,max:number)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
 const opt=(v:any,max:number)=>v===null||int(v,max);
 if(!uuid(body.id)||!uuid(body.report_id)||!int(body.revision,999999)||!["transcription","provider_revision","other"].includes(body.reason)||!int(body.impressions,1e9)||!int(body.clicks,body.impressions)||!int(body.revenue_cents,1e11)||!opt(body.requests,1e9)||!opt(body.filled,body.requests??0)||(body.requests===null)!==(body.filled===null)||!opt(body.completed,body.impressions))return response(400,{error:"Correção inválida"});
 const r=await fetch(URL+"/rest/v1/rpc/arena_command_ad_correct_v1",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify({p_id:body.id,p_report:body.report_id,p_revision:body.revision,p_reason:body.reason,p_impressions:body.impressions,p_clicks:body.clicks,p_requests:body.requests,p_filled:body.filled,p_completed:body.completed,p_revenue:body.revenue_cents,p_actor:user.id}),signal:AbortSignal.timeout(10000),redirect:"error"});
 if(!r.ok)return response(503,{error:"Correção não confirmada."});
 return await audit(await r.json()===true?response(200,{ok:true}):response(409,{error:"Relatório alterado ou inexistente. Atualize os dados."}));
 }
 if(body.action==="ad_report_add"){
 const int=(v:any,max:number)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
 const opt=(v:any,max:number)=>v===null||int(v,max);
 const date=body.report_date,provider=body.provider,placement=body.placement;
 if(!uuid(body.id)||!validDay(date)||date>new Date().toISOString().slice(0,10)||typeof provider!=="string"||!/^[A-Za-z0-9._ -]{1,60}$/.test(provider)||!provider.trim()||typeof placement!=="string"||!/^[A-Za-z0-9._ -]{1,80}$/.test(placement)||!placement.trim()||!int(body.impressions,1e9)||!int(body.clicks,body.impressions)||!int(body.revenue_cents,1e11)||!opt(body.requests,1e9)||!opt(body.filled,body.requests??0)||(body.requests===null)!==(body.filled===null)||!opt(body.completed,body.impressions))return response(400,{error:"Relatório inválido"});
 const r=await fetch(URL+"/rest/v1/rpc/arena_command_ad_report_add_v1",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify({p_id:body.id,p_date:date,p_provider:provider.trim().toLowerCase(),p_placement:placement.trim().toLowerCase(),p_impressions:body.impressions,p_clicks:body.clicks,p_requests:body.requests,p_filled:body.filled,p_completed:body.completed,p_revenue:body.revenue_cents,p_actor:user.id}),signal:AbortSignal.timeout(10000),redirect:"error"});
 if(!r.ok)return response(503,{error:"Relatório não confirmado."});
 return await audit(await r.json()===true?response(200,{ok:true}):response(409,{error:"Já existe um relatório para esta data, fornecedor e posição."}));
 }
 if(body.action==="stripe_reconcile")return await audit(await reconcile(body));
 if(["liveops_create","liveops_state"].includes(body.action))return await audit(await liveopsMutation(body,user));
 if(body.action!==undefined)return response(400,{error:"Ação inválida"});
 const days=[7,30,90].includes(body.days)?body.days:30;
 const now=new Date(),start=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()-days+1)).toISOString();
 const dates=Array.from({length:days},(_,i)=>new Date(Date.parse(start)+i*86400000).toISOString().slice(0,10));
 const filter="&created_at=gte."+encodeURIComponent(start);
 const modules:Record<string,string[]>={home:["accounts","orders","backups","commercial","telemetry","cloud"],users:["accounts","backups","telemetry","cloud","cloudPlayers","reviews"],finance:["orders","business"],businessReport:["orders","business","adReports"],commercial:["commercial","business","adReports"],liveops:["liveops","commercial"],notifications:["liveops","commercial","orders","cloud","playerAnalytics","betaSupport"],economy:["economySummary","ledger","cloud"],game:["telemetry","gameSummary","cloud","playerAnalytics"],security:["commercial","securityAudit"],diagnostics:["accounts","orders","wallet","ledger","backups","commercial","telemetry","cloud"]};
 // Production aggregate installed; explicit 0 disables the admin reader without changing consent or ingestion.
 const nativeEnabled=Deno.env.get("ARENA_NATIVE_TELEMETRY_V6")!=="0";
 if(nativeEnabled)for(const m of ["home","users","game","diagnostics"])modules[m].push("nativeTelemetry");
 const mod=typeof body.module==="string"&&Object.hasOwn(modules,body.module)?body.module:"home",requested=modules[mod];
 const status:Record<string,string>={};
 const none={rows:[],total:0,partial:false};
 const run=async(name:string,fn:()=>Promise<any>,fallback:any)=>{if(!requested.includes(name)){status[name]="not_requested";return fallback}try{const result=await fn();status[name]="ok";return result}catch{status[name]="error";return fallback}};
 const [a,o,w,l,b,c,t,biz,gameSummary,economySummary,liveops,cloud,nativeTelemetry]=await Promise.all([
 run("accounts",accounts,none),
 run("orders",async()=>{const r=await fetch(URL+"/rest/v1/rpc/arena_command_finance_summary_v2",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify({p_days:days}),signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error("finance summary unavailable");const d=await r.json();if(!d||typeof d.orders!=="number"||!Array.isArray(d.series)||!Array.isArray(d.rows))throw Error("invalid finance summary");return {...d,total:d.orders,partial:false}},null),
 run("wallet",()=>table("arena_resource_wallet_v1","select=resource,balance,user_id,updated_at&order=user_id.asc,resource.asc"),none),
 run("ledger",()=>table("arena_resource_ledger_v1","select=id,resource,delta,reason,created_at&order=created_at.desc,id.desc"+filter),none),
 run("backups",()=>table("arena_progress_backup_v1","select=user_id,revision,updated_at&order=updated_at.desc,user_id.asc"),none),
 run("commercial",()=>call("/rest/v1/arena_commercial_state_v1?select=revision,policy,history&id=eq.1"),{data:[]}),
 run("telemetry",async()=>{const r=await fetch(URL+"/rest/v1/rpc/arena_telemetry_summary_v1",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify({p_days:days}),signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error("telemetry unavailable");const v=await r.json();if(!v||typeof v.events!=="number")throw Error("invalid telemetry");return v},null),
 run("business",async()=>{const r=await fetch(URL+"/rest/v1/rpc/arena_command_business_summary_v1",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify({p_days:days}),signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error("business unavailable");return await r.json()},null),
 run("gameSummary",async()=>{const r=await fetch(URL+"/rest/v1/rpc/arena_command_game_summary_v1",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify({p_days:days}),signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error("gameSummary unavailable");return await r.json()},null),
 run("economySummary",async()=>{const r=await fetch(URL+"/rest/v1/rpc/arena_command_economy_summary_v1",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify({p_days:days}),signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error("economySummary unavailable");return await r.json()},null),
 run("liveops",async()=>{const r=await fetch(URL+"/rest/v1/rpc/arena_command_liveops_summary_v1",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error("liveops unavailable");return await r.json()},null),
 run("cloud",async()=>{const r=await fetch(URL+"/rest/v1/rpc/arena_command_cloud_summary_v1",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify({p_days:days}),signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error("cloud summary unavailable");const d=await r.json();if(!d||typeof d.accounts!=="number")throw Error("invalid cloud summary");return d},null),
 run("nativeTelemetry",async()=>{const r=await fetch(URL+"/rest/v1/rpc/arena_command_native_telemetry_v6",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify({p_days:days}),signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error("native telemetry unavailable");const d=await r.json();if(!d||typeof d.events!=="number"||!Array.isArray(d.daily)||!Array.isArray(d.modes)||!Array.isArray(d.rarities)||!Array.isArray(d.progression))throw Error("invalid native summary");return {...d,collection:"enabled"}},null)
 ]);
 const betaSupport=await run("betaSupport",async()=>{const r=await fetch(URL+"/rest/v1/rpc/arena_command_beta_support_v1",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify({p_days:days}),signal:AbortSignal.timeout(10000),redirect:"error"});if(!r.ok)throw Error("support unavailable");const d=await r.json();if(!d||!Number.isSafeInteger(d.total)||d.total<0||!Array.isArray(d.rows)||d.rows.length>100)throw Error("invalid support summary");return d},null);
 const ok=(name:string)=>status[name]==="ok";
 const users:any[]=a.rows;
 const financeSeries=new Map((o?.series||[]).map((v:any)=>[v.date,v]));
 const state=c.data[0]||{},policy=state.policy||{},campaigns=Array.isArray(policy.campaigns)?policy.campaigns:[];
 const resources=["crystals","credits","balls","energy"].map(resource=>({resource,balance:sum(w.rows.filter(r=>r.resource===resource),"balance"),earned:sum(l.rows.filter(r=>r.resource===resource&&r.delta>0),"delta"),spent:-sum(l.rows.filter(r=>r.resource===resource&&r.delta<0),"delta")}));
 const partial=[["accounts",a],["orders",o],["wallet",w],["ledger",l],["backups",b]].filter(([,v]:any)=>v?.partial).map(([k])=>k);
 const cloudPlayers=mod==="users"&&ok("cloud")?await run("cloudPlayers",async()=>{const r=await fetch(URL+"/rest/v1/rpc/arena_command_cloud_players_v1",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify({p_days:days}),signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error("player profiles unavailable");const d=await r.json();if(!d||typeof d!=="object"||Array.isArray(d))throw Error("invalid profiles");return d},null):null;
 const reviews=await run("reviews",async()=>{const r=await fetch(URL+"/rest/v1/rpc/arena_command_review_summary_v1",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(10000),redirect:"error"});if(!r.ok)throw Error("review summary unavailable");const d=await r.json();if(!d||typeof d!=="object"||Array.isArray(d))throw Error("invalid reviews");return d},null);
 const adReports=await run("adReports",async()=>{const r=await fetch(URL+"/rest/v1/rpc/arena_command_ad_summary_v1",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify({p_days:days}),signal:AbortSignal.timeout(10000),redirect:"error"});if(!r.ok)throw Error("ad reporting unavailable");const d=await r.json();if(!d||!Array.isArray(d.rows)||!Array.isArray(d.groups))throw Error("invalid report");return d},null);
 const playerAnalytics=await run("playerAnalytics",async()=>{const r=await fetch(URL+"/rest/v1/rpc/arena_command_player_analytics_v1",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify({p_days:days}),signal:AbortSignal.timeout(10000),redirect:"error"});if(!r.ok)throw Error("player analytics unavailable");const d=await r.json();if(!d||!Array.isArray(d.daily)||!Array.isArray(d.cohorts))throw Error("invalid analytics");return d},null);
 const securityAudit=await run("securityAudit",async()=>{const r=await fetch(URL+"/rest/v1/rpc/arena_command_security_summary_v1",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify({p_days:days}),signal:AbortSignal.timeout(10000),redirect:"error"});if(!r.ok)throw Error("security audit unavailable");const d=await r.json();if(!d||!Array.isArray(d.rows))throw Error("invalid audit");return d},null);
 const securitySession=mod==="security"?{verifiedFactors:Array.isArray(user.factors)?user.factors.filter((f:any)=>f.status==="verified").length:null}:null;
 return response(200,{cloudPlayers,reviews,adReports,playerAnalytics,securityAudit,securitySession,betaSupport:ok("betaSupport")?betaSupport:null,source:"Pokémon Arena Online · Supabase",at:now.toISOString(),days,start,partial,module:mod,sourceStatus:status,nativeTelemetryState:!nativeEnabled?"disabled":status.nativeTelemetry==="ok"?"available":status.nativeTelemetry==="error"?"unavailable":"not_requested",nativeTelemetry:ok("nativeTelemetry")?nativeTelemetry:null,cloud:ok("cloud")?cloud:null,liveops:ok("liveops")?liveops:null,gameSummary:ok("gameSummary")?gameSummary:null,economySummary:ok("economySummary")?economySummary:null,business:ok("business")?biz:null,stripeConfigured:(Deno.env.get("ARENA_STRIPE_REPORTING_KEY")||"").startsWith("rk_live_"),telemetry:ok("telemetry")?t:null,
 accounts:ok("accounts")||ok("backups")?{total:ok("accounts")?a.total:null,new:ok("accounts")&&!a.partial?users.filter(r=>r.created_at>=start).length:null,confirmed:ok("accounts")&&!a.partial?users.filter(r=>r.email_confirmed_at).length:null,backups:ok("backups")?b.total:null,rows:ok("accounts")?users.sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))).slice(0,100).map(r=>({id:r.id,email:mask(r.email),created:r.created_at,last:r.last_sign_in_at||null,confirmed:!!r.email_confirmed_at,admin:r.app_metadata?.arena_command_admin===true})):null}:null,
 finance:ok("orders")?{orders:o.orders,delivered:o.delivered,pending:o.pending,refunded:o.refunded,cancelled:o.cancelled,revenue:o.revenue,deliveredInPeriod:o.deliveredInPeriod,refundValue:o.refundValue,buyers:o.buyers,previousRevenue:o.previousRevenue,previousOrders:o.previousOrders,previousDeliveries:o.previousDeliveries,deliveredBuyers:o.deliveredBuyers,pendingOver24h:o.pendingOver24h,products:o.products,rows:o.rows}:null,
 series:ok("accounts")||ok("orders")?dates.map(date=>({date,newUsers:ok("accounts")&&!a.partial?users.filter(r=>String(r.created_at).startsWith(date)).length:null,revenue:ok("orders")?(financeSeries.get(date) as any)?.revenue??null:null,orders:ok("orders")?(financeSeries.get(date) as any)?.orders??null:null})):[],
 economy:ok("economySummary")||ok("wallet")||ok("ledger")?{resources:ok("economySummary")?economySummary.resources:resources.map(r=>({...r,balance:ok("wallet")&&!w.partial?r.balance:null,earned:ok("ledger")&&!l.partial?r.earned:null,spent:ok("ledger")&&!l.partial?r.spent:null})),wallets:ok("economySummary")?economySummary.wallets:ok("wallet")?w.total:null,ledger:ok("economySummary")?economySummary.movements:ok("ledger")?l.total:null,rows:ok("ledger")?l.rows.slice(0,100):null}:null,
 commercial:ok("commercial")?{revision:state.revision??null,mode:policy.mode??null,emergencyStop:policy.emergencyStop??null,approvals:["qaApproved","rightsApproved","privacyApproved","releaseApproved","audienceApproved","contractApproved"].map(k=>({key:k,value:policy[k]===true})),campaigns:campaigns.map((x:any)=>({id:x.id,name:x.name,title:x.title,start:x.start,end:x.end})),history:(Array.isArray(state.history)?state.history:[]).slice(-100).map((x:any)=>({revision:x.revision,at:x.at,action:x.action}))}:null,
 backups:ok("backups")?b.rows.slice(0,100).map((r:any)=>({id:r.user_id,revision:r.revision,updated:r.updated_at})):null});
 }catch(e){console.error("arena command snapshot failed",String(e));return response(503,{error:"Fonte de dados indisponível. Tente novamente."})}
});