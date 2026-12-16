const URL=Deno.env.get("SUPABASE_URL")!, KEY=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, ANON=Deno.env.get("SUPABASE_ANON_KEY")!;
const headers={"Content-Type":"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
const response=(n:number,v:unknown)=>new Response(JSON.stringify(v),{status:n,headers});
const fail=(s:string)=>{throw new Error(s)};
const call=async(path:string,token=KEY,api=KEY,extra:Record<string,string>={})=>{const r=await fetch(URL+path,{headers:{apikey:api,Authorization:"Bearer "+token,...extra}});if(!r.ok)fail("upstream "+r.status);return {data:await r.json(),headers:r.headers}};
const LIMIT=10000;
async function table(name:string,query:string){const rows:any[]=[];let total:number|null=null;for(let i=0;i<LIMIT;i+=1000){const r=await call("/rest/v1/"+name+"?"+query,KEY,KEY,{Range:i+"-"+(i+999),Prefer:"count=exact","Range-Unit":"items"});const m=r.headers.get("content-range")?.match(/\/(\d+)$/);if(m)total=Number(m[1]);if(!Array.isArray(r.data))fail("invalid response");rows.push(...r.data);if(r.data.length<1000||total!==null&&rows.length>=total)break;}return {rows,total:total??rows.length,partial:total===null?rows.length>=LIMIT:total>rows.length}}
async function accounts(){const rows:any[]=[];let total:number|null=null;for(let page=1;page<=10;page++){const r=await call("/auth/v1/admin/users?page="+page+"&per_page=1000");const a=r.data.users;if(!Array.isArray(a))fail("invalid users");rows.push(...a);if(Number.isInteger(r.data.total))total=r.data.total;const h=r.headers.get("x-total-count");if(h&&/^\d+$/.test(h))total=Number(h);if(a.length<1000||total!==null&&rows.length>=total)break;}return {rows,total:total??rows.length,partial:total===null?rows.length>=LIMIT:total>rows.length}}
const sum=(rows:any[],key:string)=>rows.reduce((s,r)=>s+Number(r[key]||0),0);
const mask=(s:string)=>{if(!s)return "—";const i=s.indexOf("@");return i<1?"—":s.slice(0,1)+"•••"+s.slice(i)};
Deno.serve(async(req)=>{
 if(req.method!=="POST")return response(405,{error:"Método inválido"});
 try{
 const auth=req.headers.get("Authorization")||"";
 if(!auth.startsWith("Bearer ")||auth.length>8192)return response(401,{error:"Sessão necessária"});
 const verify=await fetch(URL+"/auth/v1/user",{headers:{apikey:ANON,Authorization:auth}});
 if(!verify.ok)return response(401,{error:"Sessão inválida"});
 const user=await verify.json();
 if(user.app_metadata?.arena_command_admin!==true||!user.email_confirmed_at)return response(403,{error:"Conta sem permissão administrativa"});
 const body=await req.json().catch(()=>({}));if(body.action==="verify")return response(200,{authorized:true});
 const days=[7,30,90].includes(body.days)?body.days:30;
 const now=new Date(),start=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()-days+1)).toISOString();
 const dates=Array.from({length:days},(_,i)=>new Date(Date.parse(start)+i*86400000).toISOString().slice(0,10));
 const filter="&created_at=gte."+encodeURIComponent(start);
 const modules:Record<string,string[]>={home:["accounts","orders","backups","commercial","telemetry"],users:["accounts","backups","telemetry"],finance:["orders"],commercial:["commercial"],economy:["wallet","ledger"],game:["telemetry"],diagnostics:["accounts","orders","wallet","ledger","backups","commercial","telemetry"]};
 const mod=typeof body.module==="string"&&Object.hasOwn(modules,body.module)?body.module:"home",requested=modules[mod];
 const status:Record<string,string>={};
 const none={rows:[],total:0,partial:false};
 const run=async(name:string,fn:()=>Promise<any>,fallback:any)=>{if(!requested.includes(name)){status[name]="not_requested";return fallback}try{const result=await fn();status[name]="ok";return result}catch{status[name]="error";return fallback}};
 const [a,o,w,l,b,c,t]=await Promise.all([
 run("accounts",accounts,none),
 run("orders",()=>table("arena_resource_orders_v1","select=id,user_id,resource,quantity,price_cents,status,created_at,delivered_at&order=created_at.desc,id.desc&or=(created_at.gte."+encodeURIComponent(start)+",delivered_at.gte."+encodeURIComponent(start)+")"),none),
 run("wallet",()=>table("arena_resource_wallet_v1","select=resource,balance,user_id,updated_at&order=user_id.asc,resource.asc"),none),
 run("ledger",()=>table("arena_resource_ledger_v1","select=id,resource,delta,reason,created_at&order=created_at.desc,id.desc"+filter),none),
 run("backups",()=>table("arena_progress_backup_v1","select=user_id,revision,updated_at&order=updated_at.desc,user_id.asc"),none),
 run("commercial",()=>call("/rest/v1/arena_commercial_state_v1?select=revision,policy,history&id=eq.1"),{data:[]}),
 run("telemetry",async()=>{const r=await fetch(URL+"/rest/v1/rpc/arena_telemetry_summary_v1",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify({p_days:days}),signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error("telemetry unavailable");const v=await r.json();if(!v||typeof v.events!=="number")throw Error("invalid telemetry");return v},null)
 ]);
 const ok=(name:string)=>status[name]==="ok";
 const users:any[]=a.rows,orders:any[]=o.rows.filter((r:any)=>r.created_at>=start),delivered:any[]=orders.filter(r=>r.status==="delivered"),deliveredPeriod:any[]=o.rows.filter((r:any)=>r.status==="delivered"&&r.delivered_at&&r.delivered_at>=start),refunded=orders.filter(r=>r.status==="refunded"),pending=orders.filter(r=>r.status==="pending");
 const state=c.data[0]||{},policy=state.policy||{},campaigns=Array.isArray(policy.campaigns)?policy.campaigns:[];
 const resources=["crystals","credits","balls","energy"].map(resource=>({resource,balance:sum(w.rows.filter(r=>r.resource===resource),"balance"),earned:sum(l.rows.filter(r=>r.resource===resource&&r.delta>0),"delta"),spent:-sum(l.rows.filter(r=>r.resource===resource&&r.delta<0),"delta")}));
 const partial=[["accounts",a],["orders",o],["wallet",w],["ledger",l],["backups",b]].filter(([,v]:any)=>v.partial).map(([k])=>k);
 return response(200,{source:"Pokémon Arena Online · Supabase",at:now.toISOString(),days,start,partial,module:mod,sourceStatus:status,telemetry:ok("telemetry")?t:null,
 accounts:ok("accounts")||ok("backups")?{total:ok("accounts")?a.total:null,new:ok("accounts")?users.filter(r=>r.created_at>=start).length:null,confirmed:ok("accounts")?users.filter(r=>r.email_confirmed_at).length:null,backups:ok("backups")?b.total:null,rows:ok("accounts")?users.sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))).slice(0,100).map(r=>({id:r.id,email:mask(r.email),created:r.created_at,last:r.last_sign_in_at||null,confirmed:!!r.email_confirmed_at,admin:r.app_metadata?.arena_command_admin===true})):null}:null,
 finance:ok("orders")?{orders:o.partial?null:orders.length,delivered:delivered.length,pending:pending.length,refunded:refunded.length,cancelled:orders.filter(r=>r.status==="cancelled").length,revenue:sum(deliveredPeriod,"price_cents"),deliveredInPeriod:deliveredPeriod.length,refundValue:sum(refunded,"price_cents"),buyers:new Set(delivered.map(r=>r.user_id)).size,rows:orders.slice(0,100).map(({user_id,...r})=>r)}:null,
 series:ok("accounts")||ok("orders")?dates.map(date=>({date,newUsers:ok("accounts")?users.filter(r=>String(r.created_at).startsWith(date)).length:null,revenue:ok("orders")?sum(deliveredPeriod.filter(r=>String(r.delivered_at).startsWith(date)),"price_cents"):null,orders:ok("orders")?orders.filter(r=>String(r.created_at).startsWith(date)).length:null})):[],
 economy:ok("wallet")||ok("ledger")?{resources:resources.map(r=>({...r,balance:ok("wallet")?r.balance:null,earned:ok("ledger")?r.earned:null,spent:ok("ledger")?r.spent:null})),wallets:ok("wallet")?w.total:null,ledger:ok("ledger")?l.total:null,rows:ok("ledger")?l.rows.slice(0,100):null}:null,
 commercial:ok("commercial")?{revision:state.revision??null,mode:policy.mode??null,emergencyStop:policy.emergencyStop??null,approvals:["qaApproved","rightsApproved","privacyApproved","releaseApproved","audienceApproved","contractApproved"].map(k=>({key:k,value:policy[k]===true})),campaigns:campaigns.map((x:any)=>({id:x.id,name:x.name,title:x.title,start:x.start,end:x.end})),history:(Array.isArray(state.history)?state.history:[]).slice(-100).map((x:any)=>({revision:x.revision,at:x.at,action:x.action}))}:null,
 backups:ok("backups")?b.rows.slice(0,100).map((r:any)=>({id:r.user_id,revision:r.revision,updated:r.updated_at})):null});
 }catch(e){console.error("arena command snapshot failed",String(e));return response(503,{error:"Fonte de dados indisponível. Tente novamente."})}
});