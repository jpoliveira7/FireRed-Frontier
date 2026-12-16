import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {randomBytes,createHash} from 'node:crypto';
import {createSessions} from './sessions.mjs';
import {createRememberCodec,createRestorer,REMEMBER_SECONDS} from './remember.mjs';
const sessions=createSessions();
const base='https://zwjlhjawzzptszuirdqg.supabase.co',key='sb_publishable_HbEZ6HvH1-v4IpWPQ7x2Qg_TkIJwX2F',edge=base+'/functions/v1/arena-command-v2';
const html=await readFile(new URL('./index.html',import.meta.url),'utf8'),port=Number(process.env.PORT||10000),origin=process.env.RENDER_EXTERNAL_URL||'http://localhost:'+port;
const cookieName='__Host-arena_command_session';
const expiredCookie=cookie('',0);
const rememberName='__Host-arena_command_remember',codec=createRememberCodec(process.env.ARENA_REMEMBER_KEY);
const restorer=createRestorer({codec,sessions,renew});
const clearCookies=[expiredCookie,namedCookie(rememberName,'',0)];
const assets=new Map();for(const [file,type] of [['theme.css','text/css; charset=utf-8'],['ui.mjs','text/javascript; charset=utf-8'],['views.mjs','text/javascript; charset=utf-8'],['app.mjs','text/javascript; charset=utf-8'],['workspace.mjs','text/javascript; charset=utf-8']]){const body=await readFile(new URL('./assets/'+file,import.meta.url),'utf8');assets.set('/assets/'+file,{type,body,etag:'"'+createHash('sha256').update(body).digest('hex')+'"'});}const attempts=new Map();const recovery=new Map();let recoveryCount=0,recoveryStart=Date.now();let total=0,windowStart=Date.now();
const icon='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect width="192" height="192" rx="40" fill="#121b2c"/><path d="M96 26 156 60v72l-60 34-60-34V60z" fill="#1e3347" stroke="#62e5cb" stroke-width="5"/><path d="M58 127 96 53l38 74h-15l-9-19H82l-9 19zm30-32h16L96 78z" fill="#62e5cb"/></svg>';
function readCookie(req,name){return (req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.slice(name.length+1)||''}
function token(req){return readCookie(req,cookieName)}
function namedCookie(name,v,max){return name+'='+v+'; Path=/'+(max==null?'':'; Max-Age='+max)+'; HttpOnly; Secure; SameSite=Strict'}
function cookie(v,max){return namedCookie(cookieName,v,max)}
function sessionCookies(req,id,s,force=false){
 const out=[];
 if(force||token(req)!==id)out.push(cookie(id,null));
 if(s?.rememberUntil>Date.now()&&codec){
  if(s.rememberRefresh!==s.refresh||!s.rememberValue){s.rememberValue=codec.seal(s.refresh,s.rememberUntil);s.rememberRefresh=s.refresh}
  if(s.rememberValue&&readCookie(req,rememberName)!==s.rememberValue)out.push(namedCookie(rememberName,s.rememberValue,Math.max(1,Math.floor((s.rememberUntil-Date.now())/1000))));
 }else if(force||readCookie(req,rememberName))out.push(namedCookie(rememberName,'',0));
 return out.length?{'Set-Cookie':out}:{};
}
function invalidate(req,id){const old=sessions.remove(id);sessions.remove(token(req));restorer.forget(readCookie(req,rememberName));if(old?.rememberValue)restorer.forget(old.rememberValue);return old}
async function resolveSession(req){
 let id=token(req),t=await sessions.access(id,renew);
 if(!t&&codec){const saved=readCookie(req,rememberName);if(saved){id=await restorer.restore(saved);if(id)t=await sessions.access(id,renew)}}
 return {id,t};
}
async function read(req){let n=0;const chunks=[];for await(const chunk of req){n+=chunk.length;if(n>16384)throw Object.assign(Error('body'),{status:413});chunks.push(chunk)}try{const b=JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}');if(!b||typeof b!=='object'||Array.isArray(b))throw Error();return b}catch{throw Object.assign(Error('json'),{status:400})}}
async function call(url,body,t){return fetch(url,{method:'POST',headers:{apikey:key,'Content-Type':'application/json',...(t?{Authorization:'Bearer '+t}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(45000)})}
// Fixed destination; no user-controlled URL, credentials or upstream response exposed.
let cloudProbeCache=null, cloudProbePending=null;
async function cloudProbe(){
 if(cloudProbeCache&&Date.now()-cloudProbeCache.checkedAt<30000)return cloudProbeCache;
 if(cloudProbePending)return cloudProbePending;
 cloudProbePending=(async()=>{const start=Date.now();let status='unavailable';
  try{const r=await fetch('https://pokemon-arena-cloud56.onrender.com/health',{redirect:'error',signal:AbortSignal.timeout(6000),headers:{Accept:'application/json'}});if(r.ok){const v=await r.json();if(v?.ok===true&&v?.storage==='postgresql'&&v?.cloud===true)status='ok';else status='degraded'}else if(r.status===503)status='degraded'}catch{}
  return cloudProbeCache={status,latencyMs:Date.now()-start,checkedAt:Date.now()};
 })();try{return await cloudProbePending}finally{cloudProbePending=null}
}
async function renew(refresh){const r=await call(base+'/auth/v1/token?grant_type=refresh_token',{refresh_token:refresh});if(r.status===400||r.status===401||r.status===403)return null;if(!r.ok)throw Error('refresh unavailable');return r.json()}
const server=http.createServer(async(req,res)=>{
 const nonce=randomBytes(18).toString('base64');const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Strict-Transport-Security':'max-age=31536000','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Content-Security-Policy':"default-src 'none'; script-src 'self' 'nonce-"+nonce+"'; style-src 'self' 'nonce-"+nonce+"'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"};
 const send=(n,b,type='application/json; charset=utf-8',extra={})=>{res.writeHead(n,{...headers,'Content-Type':type,...extra});res.end(type.startsWith('application/json')?JSON.stringify(b):b)};
 try{
 if(req.method==='GET'&&assets.has(req.url)){const a=assets.get(req.url),extra={'Cache-Control':'public, max-age=0, must-revalidate','ETag':a.etag};if(req.headers['if-none-match']===a.etag)return send(304,'',a.type,extra);return send(200,a.body,a.type,extra);}
 if(req.method==='GET'&&req.url==='/healthz')return send(200,{status:'ok',app:'arena-command',version:'7.0.0-rc.2',rememberAvailable:!!codec});
 if(req.method==='GET'&&req.url==='/manifest.webmanifest')return send(200,JSON.stringify({name:'Arena Command',short_name:'Command',start_url:'/',display:'standalone',background_color:'#0a101d',theme_color:'#0a101d',icons:[{src:'/icon.svg',sizes:'any',type:'image/svg+xml',purpose:'any maskable'}]}),'application/manifest+json');
 if(req.method==='GET'&&req.url==='/icon.svg')return send(200,icon,'image/svg+xml');
 if(req.method==='GET'&&(req.url==='/'||req.url.startsWith('/?')))return send(200,html.replaceAll('__NONCE__',nonce),'text/html; charset=utf-8');
 if(req.method!=='POST'||!['/api/login','/api/snapshot','/api/logout','/api/set-password','/api/recover','/api/business'].includes(req.url))return send(404,{error:'Não encontrado'});
 if(req.headers.origin!==origin||!/^application\/json(?:\s*;|$)/i.test(String(req.headers['content-type']||'')))return send(403,{error:'Origem inválida'});
 if(req.url==='/api/logout'){let failed=false;try{const {id,t}=await resolveSession(req);invalidate(req,id);if(t){const r=await call(base+'/auth/v1/logout?scope=local',{},t);if(!r.ok&&r.status!==401&&r.status!==403)failed=true}}catch{failed=true;invalidate(req,token(req))}return send(failed?503:200,failed?{error:'Sessão removida deste dispositivo; revogação remota não confirmada.'}:{ok:true},undefined,{'Set-Cookie':clearCookies})}
 const body=await read(req);
 if(req.url==='/api/recover'){
 const email=typeof body.email==='string'?body.email.trim().toLowerCase():'';
 if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return send(400,{error:'Introduza um e-mail válido.'});
 const now=Date.now();if(now-recoveryStart>600000){recovery.clear();recoveryCount=0;recoveryStart=now;}
 const ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',').pop().trim();
 const k='ip:'+ip,m='email:'+email;
 if(recoveryCount>=30||(recovery.get(k)||0)>=5||(recovery.get(m)||0)>=2)return send(429,{error:'Demasiados pedidos. Tente novamente mais tarde.'});
 recoveryCount++;recovery.set(k,(recovery.get(k)||0)+1);recovery.set(m,(recovery.get(m)||0)+1);
 const r=await call(base+'/auth/v1/recover?redirect_to='+encodeURIComponent((process.env.ARENA_RECOVERY_ORIGIN||origin).replace(/\/$/,'')+'/'),{email});
 if(!r.ok)return send(r.status===429?429:503,{error:r.status===429?'Limite de envio atingido. Tente mais tarde.':'Não foi possível solicitar a recuperação. Tente mais tarde.'});
 return send(200,{ok:true,message:'Se a conta existir, receberá um e-mail de recuperação.'});
 }
 if(req.url==='/api/set-password'){
 const t=body.accessToken,p=body.password;
 if(typeof t!=='string'||t.length>8192||typeof p!=='string'||p.length<12||p.length>128)return send(400,{error:'Utilize uma palavra-passe de 12 a 128 caracteres.'});
 const v=await fetch(base+'/auth/v1/user',{headers:{apikey:key,Authorization:'Bearer '+t},signal:AbortSignal.timeout(15000)});
 if(!v.ok)return send(401,{error:'Link inválido ou expirado. Peça um novo link.'});
 const u=await v.json();
 if(!u.email_confirmed_at||u.app_metadata?.arena_command_admin!==true)return send(403,{error:'Conta sem autorização administrativa.'});
 const updated=await fetch(base+'/auth/v1/user',{method:'PUT',headers:{apikey:key,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({password:p}),signal:AbortSignal.timeout(15000)});
 if(!updated.ok)return send(400,{error:'Não foi possível definir a palavra-passe. Peça um novo link ou escolha outra palavra-passe.'});
 return send(200,{ok:true});
 }
 if(req.url==='/api/login'){
 const now=Date.now();if(now-windowStart>600000){attempts.clear();total=0;windowStart=now}
 const ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',').pop().trim();
 const count=attempts.get(ip)||0;if(count>=8||total>=200)return send(429,{error:'Demasiadas tentativas. Tente mais tarde.'});attempts.set(ip,count+1);total++;
 if(typeof body.email!=='string'||typeof body.password!=='string'||body.email.length>254||body.password.length>1024)return send(400,{error:'Credenciais inválidas'});
 if(body.remember===true&&!codec)return send(503,{error:'Sessão persistente indisponível. Desmarque a opção para entrar.'});
 const r=await call(base+'/auth/v1/token?grant_type=password',{email:body.email,password:body.password});if(!r.ok)return send(r.status===429?429:r.status>=500?503:401,{error:r.status===429?'Demasiadas tentativas. Tente mais tarde.':r.status>=500?'Autenticação temporariamente indisponível.':'Credenciais inválidas ou conta não confirmada'});
 const data=await r.json();if(typeof data.access_token!=='string')return send(502,{error:'Sessão indisponível'});
 const v=await call(edge,{action:'verify'},data.access_token);if(!v.ok)return send(v.status===403?403:503,{error:v.status===403?'Esta conta não tem autorização administrativa.':'Não foi possível validar a sessão.'});
 invalidate(req,token(req));const rememberUntil=body.remember===true?Date.now()+REMEMBER_SECONDS*1000:0;const id=sessions.create(data,{rememberUntil});if(!id)return send(503,{error:'Sessão indisponível'});const sess=sessions.get(id);const cookies=sessionCookies(req,id,sess,true);if(rememberUntil&&!sess.rememberValue){sessions.remove(id);return send(503,{error:'Não foi possível guardar a sessão. Desmarque a opção para entrar.'},undefined,{'Set-Cookie':clearCookies})}attempts.delete(ip);return send(200,{ok:true,remember:!!rememberUntil,auditWarning:v.headers.get('X-Command-Audit')==='unavailable'},undefined,cookies);
 }
 const {id,t}=await resolveSession(req);if(!t)return send(401,{error:'Inicie sessão para consultar dados reais.'},undefined,{'Set-Cookie':clearCookies});
 const sess=sessions.get(id);if(!sess)return send(401,{error:'Sessão terminada'},undefined,{'Set-Cookie':clearCookies});
 if(req.url==='/api/business'){if(!['business_create','business_archive','stripe_reconcile','liveops_create','liveops_state','review_add','ad_report_add','ad_report_correct'].includes(body.action))return send(400,{error:'Ação inválida'});const r=await call(edge,body,t);if(r.status===401||r.status===403){invalidate(req,id);return send(r.status,await r.json(),undefined,{'Set-Cookie':clearCookies})}if(sessions.get(id)!==sess)return send(401,{error:'Sessão terminada'},undefined,{'Set-Cookie':clearCookies});const result=await r.json();return send(r.status,r.headers.get('X-Command-Audit')==='unavailable'?{...result,auditWarning:true}:result,undefined,sessionCookies(req,id,sess));}
 const mod=['home','users','finance','businessReport','commercial','economy','game','liveops','notifications','security','diagnostics'].includes(body.module)?body.module:'home';
 const r=await call(edge,{days:[7,30,90].includes(body.days)?body.days:30,module:mod},t);const d=await r.json();if(r.status===401||r.status===403)invalidate(req,id);else if(sessions.get(id)!==sess)return send(401,{error:'Sessão terminada'},undefined,{'Set-Cookie':clearCookies});const probe=r.ok&&mod==='diagnostics'?await cloudProbe():null;if(r.ok&&sessions.get(id)!==sess)return send(401,{error:'Sessão terminada'},undefined,{'Set-Cookie':clearCookies});return send(r.status,r.ok?{...d,...(probe?{cloudProbe:probe}:{}),remember:!!sess.rememberUntil}:d,undefined,r.status===401||r.status===403?{'Set-Cookie':clearCookies}:sessionCookies(req,id,sess));
 }catch(e){if(e?.status===413||e?.status===400)return send(e.status,{error:e.status===413?'Pedido demasiado grande':'JSON inválido'});console.error('command request failed',e?.name);return send(503,{error:'Serviço temporariamente indisponível.'})}
});
server.requestTimeout=55000;server.headersTimeout=10000;server.listen(port,'0.0.0.0',()=>console.log('Arena Command listening'));
