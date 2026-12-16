import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {randomBytes,createHash} from 'node:crypto';
import {createSessions} from './sessions.mjs';
const sessions=createSessions();
const base='https://zwjlhjawzzptszuirdqg.supabase.co',key='sb_publishable_HbEZ6HvH1-v4IpWPQ7x2Qg_TkIJwX2F',edge=base+'/functions/v1/arena-command-v2';
const html=await readFile(new URL('./index.html',import.meta.url),'utf8'),port=Number(process.env.PORT||10000),origin=process.env.RENDER_EXTERNAL_URL||'http://localhost:'+port;
const cookieName='__Host-arena_command_session';
const expiredCookie=cookie('',0);
const assets=new Map();for(const [file,type] of [['theme.css','text/css; charset=utf-8'],['ui.mjs','text/javascript; charset=utf-8'],['views.mjs','text/javascript; charset=utf-8'],['app.mjs','text/javascript; charset=utf-8'],['workspace.mjs','text/javascript; charset=utf-8']]){const body=await readFile(new URL('./assets/'+file,import.meta.url),'utf8');assets.set('/assets/'+file,{type,body,etag:'"'+createHash('sha256').update(body).digest('hex')+'"'});}const attempts=new Map();const recovery=new Map();let recoveryCount=0,recoveryStart=Date.now();let total=0,windowStart=Date.now();
const icon='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect width="192" height="192" rx="40" fill="#121b2c"/><path d="M96 26 156 60v72l-60 34-60-34V60z" fill="#1e3347" stroke="#62e5cb" stroke-width="5"/><path d="M58 127 96 53l38 74h-15l-9-19H82l-9 19zm30-32h16L96 78z" fill="#62e5cb"/></svg>';
function token(req){return (req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='))?.slice(cookieName.length+1)||''}
function cookie(v,max){return cookieName+'='+v+'; Path=/; Max-Age='+max+'; HttpOnly; Secure; SameSite=Strict'}
async function read(req){let n=0;const chunks=[];for await(const chunk of req){n+=chunk.length;if(n>16384)throw Object.assign(Error('body'),{status:413});chunks.push(chunk)}try{const b=JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}');if(!b||typeof b!=='object'||Array.isArray(b))throw Error();return b}catch{throw Object.assign(Error('json'),{status:400})}}
async function call(url,body,t){return fetch(url,{method:'POST',headers:{apikey:key,'Content-Type':'application/json',...(t?{Authorization:'Bearer '+t}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(45000)})}
async function renew(refresh){const r=await call(base+'/auth/v1/token?grant_type=refresh_token',{refresh_token:refresh});if(r.status===400||r.status===401||r.status===403)return null;if(!r.ok)throw Error('refresh unavailable');return r.json()}
const server=http.createServer(async(req,res)=>{
 const nonce=randomBytes(18).toString('base64');const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Strict-Transport-Security':'max-age=31536000','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Content-Security-Policy':"default-src 'none'; script-src 'self' 'nonce-"+nonce+"'; style-src 'self' 'nonce-"+nonce+"'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"};
 const send=(n,b,type='application/json; charset=utf-8',extra={})=>{res.writeHead(n,{...headers,'Content-Type':type,...extra});res.end(type.startsWith('application/json')?JSON.stringify(b):b)};
 try{
 if(req.method==='GET'&&assets.has(req.url)){const a=assets.get(req.url),extra={'Cache-Control':'public, max-age=0, must-revalidate','ETag':a.etag};if(req.headers['if-none-match']===a.etag)return send(304,'',a.type,extra);return send(200,a.body,a.type,extra);}
 if(req.method==='GET'&&req.url==='/healthz')return send(200,{status:'ok',app:'arena-command',version:'5.1.0-rc.1'});
 if(req.method==='GET'&&req.url==='/manifest.webmanifest')return send(200,JSON.stringify({name:'Arena Command',short_name:'Command',start_url:'/',display:'standalone',background_color:'#0a101d',theme_color:'#0a101d',icons:[{src:'/icon.svg',sizes:'any',type:'image/svg+xml',purpose:'any maskable'}]}),'application/manifest+json');
 if(req.method==='GET'&&req.url==='/icon.svg')return send(200,icon,'image/svg+xml');
 if(req.method==='GET'&&(req.url==='/'||req.url.startsWith('/?')))return send(200,html.replaceAll('__NONCE__',nonce),'text/html; charset=utf-8');
 if(req.method!=='POST'||!['/api/login','/api/snapshot','/api/logout','/api/set-password','/api/recover','/api/business'].includes(req.url))return send(404,{error:'Não encontrado'});
 if(req.headers.origin!==origin||!/^application\/json(?:\s*;|$)/i.test(String(req.headers['content-type']||'')))return send(403,{error:'Origem inválida'});
 if(req.url==='/api/logout'){const old=sessions.remove(token(req));if(old)try{await call(base+'/auth/v1/logout?scope=local',{},old.access)}catch{}return send(200,{ok:true},undefined,{'Set-Cookie':expiredCookie})}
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
 if(!u.email_confirmed_at)return send(403,{error:'Confirme primeiro o e-mail.'});
 const updated=await fetch(base+'/auth/v1/user',{method:'PUT',headers:{apikey:key,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({password:p}),signal:AbortSignal.timeout(15000)});
 if(!updated.ok)return send(400,{error:'Não foi possível definir a palavra-passe. Peça um novo link ou escolha outra palavra-passe.'});
 return send(200,{ok:true});
 }
 if(req.url==='/api/login'){
 const now=Date.now();if(now-windowStart>600000){attempts.clear();total=0;windowStart=now}
 const ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',').pop().trim();
 const count=attempts.get(ip)||0;if(count>=8||total>=200)return send(429,{error:'Demasiadas tentativas. Tente mais tarde.'});attempts.set(ip,count+1);total++;
 if(typeof body.email!=='string'||typeof body.password!=='string'||body.email.length>254||body.password.length>1024)return send(400,{error:'Credenciais inválidas'});
 const r=await call(base+'/auth/v1/token?grant_type=password',{email:body.email,password:body.password});if(!r.ok)return send(401,{error:'Credenciais inválidas ou conta não confirmada'});
 const data=await r.json();if(typeof data.access_token!=='string')return send(502,{error:'Sessão indisponível'});
 const v=await call(edge,{action:'verify'},data.access_token);if(!v.ok)return send(v.status===403?403:503,{error:v.status===403?'Esta conta não tem autorização administrativa.':'Não foi possível validar a sessão.'});
 sessions.remove(token(req));const id=sessions.create(data);if(!id)return send(503,{error:'Sessão indisponível'});attempts.delete(ip);return send(200,{ok:true},undefined,{'Set-Cookie':cookie(id,28800)});
 }
 const id=token(req),t=await sessions.access(id,renew);if(!t)return send(401,{error:'Inicie sessão para consultar dados reais.'},undefined,{'Set-Cookie':expiredCookie});
 if(req.url==='/api/business'){if(!['business_create','business_archive','stripe_reconcile','liveops_create','liveops_state'].includes(body.action))return send(400,{error:'Ação inválida'});const r=await call(edge,body,t);if(r.status===401||r.status===403){sessions.remove(id);return send(r.status,await r.json(),undefined,{'Set-Cookie':expiredCookie})}return send(r.status,await r.json());}
 const mod=['home','users','finance','commercial','economy','game','liveops','diagnostics'].includes(body.module)?body.module:'home';
 const r=await call(edge,{days:[7,30,90].includes(body.days)?body.days:30,module:mod},t);const d=await r.json();if(r.status===401||r.status===403)sessions.remove(id);return send(r.status,d,undefined,r.status===401||r.status===403?{'Set-Cookie':expiredCookie}:{});
 }catch(e){if(e?.status===413||e?.status===400)return send(e.status,{error:e.status===413?'Pedido demasiado grande':'JSON inválido'});console.error('command request failed',e?.name);return send(503,{error:'Serviço temporariamente indisponível.'})}
});
server.requestTimeout=55000;server.headersTimeout=10000;server.listen(port,'0.0.0.0',()=>console.log('Arena Command listening'));
