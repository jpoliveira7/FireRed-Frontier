// Private loopback-only browser console. No public game integration.
import {createServer} from 'node:http';
import {createHash,timingSafeEqual,randomBytes} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {normalizePolicy} from './server.mjs';
import {createClient} from './control.mjs';
import {summarize} from '../../tools/arena-commercial/ledger.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hash=s=>createHash('sha256').update(s).digest();
const money=n=>new Intl.NumberFormat('pt-PT',{style:'currency',currency:'EUR'}).format(n/100);
const date=n=>new Date(n).toISOString().slice(0,10);
function campaignEditor(p,revision,csrf){
 const fields=[['id','Identificador'],['name','Patrocinador'],['title','Título'],['description','Descrição'],['destination','URL HTTPS'],['start','Início UTC (data e hora)'],['end','Fim UTC (data e hora)']];
 const form=(c={})=>'<form method="post" action="/campaign"><input type="hidden" name="csrf" value="'+csrf+'"><input type="hidden" name="revision" value="'+revision+'"><input type="hidden" name="originalId" value="'+esc(c.id||'')+'"><div class="grid">'+fields.map(([k,label])=>'<label>'+label+'<input style="width:100%;padding:10px;color:inherit;background:#0d1729;border:1px solid #435574;border-radius:8px" name="'+k+'" '+(['start','end'].includes(k)?'type="datetime-local"':'type="text"')+' required value="'+esc(['start','end'].includes(k)?(c[k]===undefined?'':new Date(c[k]).toISOString().slice(0,16)):c[k]||'')+'"></label>').join('')+'</div><button>Guardar campanha</button></form>';
 return '<section><h2>Editor visual de campanhas</h2><p>Datas UTC. Os destinos têm de constar da lista de domínios autorizados na política.</p>'+p.campaigns.map(c=>'<details><summary>'+esc(c.name+' · '+c.title)+'</summary>'+form(c)+'<form method="post" action="/remove"><input type="hidden" name="csrf" value="'+csrf+'"><input type="hidden" name="revision" value="'+revision+'"><input type="hidden" name="id" value="'+esc(c.id)+'"><button class="stop">Remover campanha</button></form></details>').join('')+'<h3>Nova campanha</h3>'+form()+'</section>';
}
export function editCampaign(policy,form,remove=false){
 const original=form.get('originalId'),id=form.get('id');
 if(remove){if(!policy.campaigns.some(c=>c.id===id))throw Error('unknown campaign');return normalizePolicy({...policy,campaigns:policy.campaigns.filter(c=>c.id!==id)})}
 if(!/^[A-Za-z0-9_-]{1,64}$/.test(id||'')||original&& !policy.campaigns.some(c=>c.id===original)||policy.campaigns.some(c=>c.id===id&&c.id!==original))throw Error('invalid id');
 const row=Object.fromEntries(['id','name','title','description','destination'].map(k=>[k,form.get(k)]));
 for(const k of ['start','end']){const v=form.get(k);if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v||''))throw Error('invalid date');const n=Date.parse(v+'Z');if(!Number.isSafeInteger(n)||new Date(n).toISOString().slice(0,16)!==v)throw Error('invalid date');row[k]=n}
 return normalizePolicy({...policy,campaigns:[...policy.campaigns.filter(c=>c.id!==original),row]});
}
function render(state,history,finance,csrf,error=''){
 const p=state.policy, campaigns=p.campaigns||[], blocked=state.evaluation?.blocked||[];
 const rows=campaigns.map(c=>'<tr><td>'+esc(c.name)+'</td><td>'+esc(c.title)+'</td><td>'+esc(date(c.start))+'</td><td>'+esc(date(c.end))+'</td><td>'+esc(c.destination)+'</td></tr>').join('');
 const events=(history.events||[]).map(e=>'<tr><td>'+esc(e.revision)+'</td><td>'+esc(new Date(e.at).toISOString())+'</td><td>'+esc(e.action)+'</td></tr>').join('');
 return '<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Arena · Centro comercial privado</title><style>*{box-sizing:border-box}body{max-width:1100px;margin:auto;padding:16px;background:#0c1323;color:#edf3ff;font:15px system-ui}header,section{background:#152139;border:1px solid #293953;border-radius:20px;padding:18px;margin:12px 0}h1{font-size:clamp(22px,6vw,34px);margin:8px 0}h2{font-size:19px}p,small{color:#b4c5dc}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}.tile{background:#1e2d46;border-radius:12px;padding:12px}.tile strong{display:block;font-size:21px;overflow-wrap:anywhere}table{border-collapse:collapse;width:100%;font-size:13px}td,th{padding:9px;text-align:left;border-bottom:1px solid #435574;overflow-wrap:anywhere}.scroll{overflow-x:auto}textarea{width:100%;min-height:290px;background:#0d1729;color:#edf3ff;border:1px solid #435574;border-radius:10px;padding:12px;font:13px monospace}button{background:#264b87;color:white;border:0;padding:13px;border-radius:10px;font:inherit;font-weight:bold;cursor:pointer;margin-top:8px;min-height:44px}.stop{background:#973b48}.notice{color:#ffdc95}button:focus-visible,textarea:focus-visible{outline:2px solid #8cbdff;outline-offset:2px}</style></head><body><header><small class="notice">PRIVADO · PREVIEW · ENTREGA PUBLICITÁRIA DESATIVADA</small><h1>Centro comercial</h1><p>Revisão '+esc(state.revision)+' · Paragem de emergência: '+(p.emergencyStop?'ativa':'inativa')+'</p><p>Estado da avaliação: '+(state.evaluation?.ready?'Condições declaradas satisfeitas (sem autorização real)':'Bloqueado')+'</p><p class="notice">'+esc(blocked.join(' · '))+'</p><form method="post" action="/stop"><input type="hidden" name="csrf" value="'+csrf+'"><button class="stop">Desativar publicidade</button></form></header><section><h2>Indicadores financeiros</h2>'+(finance?'<div class="grid">'+[['Propostas',finance.pipeline],['Contratado',finance.contracted],['Recebido registado',finance.received],['Por receber',finance.outstanding]].map(([k,v])=>'<div class="tile"><small>'+esc(k)+'</small><strong>'+esc(money(v))+'</strong></div>').join('')+'</div><p>Arquivo comercial local, não confirmação bancária.</p>':'<p>Sem arquivo financeiro válido configurado.</p>')+'</section><section><h2>Calendário de campanhas</h2><p>'+campaigns.length+' campanha(s) configurada(s), sem entrega real.</p><div class="scroll"><table><thead><tr><th>Parceiro</th><th>Campanha</th><th>Início UTC</th><th>Fim UTC</th><th>Destino</th></tr></thead><tbody>'+rows+'</tbody></table></div></section>'+campaignEditor(p,state.revision,csrf)+'<section><h2>Configuração</h2><p>Editar JSON validado no servidor. As aprovações são declarações do operador; não verificam direitos ou contratos.</p><p class="notice" role="status">'+esc(error)+'</p><form method="post" action="/apply"><input type="hidden" name="csrf" value="'+csrf+'"><input type="hidden" name="revision" value="'+esc(state.revision)+'"><label for="policy">Política de campanhas</label><textarea id="policy" name="policy" required>'+esc(JSON.stringify(p,null,2))+'</textarea><button>Guardar revisão</button></form></section><section><h2>Histórico de operações</h2><div class="scroll"><table><thead><tr><th>Revisão</th><th>Data UTC</th><th>Ação</th></tr></thead><tbody>'+events+'</tbody></table></div></section></body></html>';
}
export function createDashboard({client,password,ledgerFile,publicOrigin,delivery,adsterraDelivery,allowedGameOrigin}={}){
 const cloud=publicOrigin?new URL(publicOrigin):null;
 if(allowedGameOrigin){const u=new URL(allowedGameOrigin);if(u.protocol!=='https:'||u.origin!==allowedGameOrigin)throw Error('Invalid game origin')}
 if(cloud&&(cloud.protocol!=='https:'||cloud.pathname!=='/'||cloud.search||cloud.hash||cloud.username||cloud.password))throw Error('Invalid public origin');
 let failed=0,windowStart=Date.now();
 if(typeof client!=='function'||typeof password!=='string'||password.length<32||password.length>128||!(/^[A-Za-z0-9_-]+$/).test(password))throw Error('Separate random dashboard password required');
 const expected=hash('Basic '+Buffer.from('arena:'+password).toString('base64')),csrf=randomBytes(32).toString('hex');
 const server=createServer(async(req,res)=>{
  const headers={'Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",'X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
  const send=(status,body,type='text/plain; charset=utf-8',extra={})=>{res.writeHead(status,{...headers,'Content-Type':type,...extra});res.end(body)};
  const port=server.address()?.port,host=cloud?cloud.host:'127.0.0.1:'+port,origin=cloud?cloud.origin:'http://'+host;
  if(cloud&&req.method==='GET'&&req.url==='/healthz')return send(200,JSON.stringify({status:'ok',deliveryEnabled:false}),'application/json');
  // Public, read-only ad specifications for the isolated top-level sponsor page.
  // Opaque Origin is not authentication; no account or private information is exposed.
  if(cloud&&req.method==='GET'&&req.url==='/api/adsterra-standalone'){
   const disabled={enabled:false,banners:[]},cors={'Access-Control-Allow-Origin':'*'};
   if(req.headers.host!==host||req.headers['x-forwarded-proto']!=='https')return send(403,JSON.stringify(disabled),'application/json',cors);
   if(req.headers.origin!=='null'||typeof adsterraDelivery!=='function')return send(200,JSON.stringify(disabled),'application/json',cors);
   try{return send(200,JSON.stringify(await adsterraDelivery()),'application/json',cors)}catch{return send(200,JSON.stringify(disabled),'application/json',cors)}
  }
  if(cloud&&req.method==='GET'&&req.url==='/api/adsterra'){
   const disabled={enabled:false,banners:[]},cors=allowedGameOrigin&&req.headers.origin===allowedGameOrigin?{'Access-Control-Allow-Origin':allowedGameOrigin,'Vary':'Origin'}:{'Vary':'Origin'};
   if(!cors['Access-Control-Allow-Origin']||typeof adsterraDelivery!=='function')return send(200,JSON.stringify(disabled),'application/json',cors);
   if(req.headers.host!==host||req.headers['x-forwarded-proto']!=='https')return send(403,JSON.stringify(disabled),'application/json',cors);
   try{return send(200,JSON.stringify(await adsterraDelivery()),'application/json',cors)}catch{return send(200,JSON.stringify(disabled),'application/json',cors)}
  }
  if(cloud&&req.method==='GET'&&req.url==='/api/sponsor'){
   const disabled={enabled:false,sponsor:null,reason:'preview-only'};
   const cors=allowedGameOrigin&&req.headers.origin===allowedGameOrigin?{'Access-Control-Allow-Origin':allowedGameOrigin,'Vary':'Origin'}:{'Vary':'Origin'};
   if(!cors['Access-Control-Allow-Origin']||typeof delivery!=='function')return send(200,JSON.stringify(disabled),'application/json',cors);
   if(req.headers.host!==host||req.headers['x-forwarded-proto']!=='https')return send(403,JSON.stringify(disabled),'application/json',cors);
   try{return send(200,JSON.stringify(await delivery()),'application/json',cors)}catch{return send(200,JSON.stringify(disabled),'application/json',cors)}
  }
  if(req.headers.host!==host||(!cloud&&req.socket.remoteAddress!=='127.0.0.1')||(cloud&&req.headers['x-forwarded-proto']!=='https'))return send(403,'Access denied');
  if(Date.now()-windowStart>600000){failed=0;windowStart=Date.now();}
  if(failed>=20)return send(429,'Too many authentication attempts');
  if(typeof req.headers.authorization!=='string'||!timingSafeEqual(hash(req.headers.authorization),expected)){if(req.headers.authorization)failed++;return send(401,'Authentication required','text/plain; charset=utf-8',{'WWW-Authenticate':'Basic realm="Arena Private", charset="UTF-8"'});}
  try{
   if(req.method==='GET'&&req.url==='/'){
    const [state,history]=await Promise.all([client('/api/admin/policy'),client('/api/admin/history')]);let finance=null;
    if(ledgerFile)try{const raw=await readFile(ledgerFile,'utf8');if(raw.length<=1024*1024)finance=summarize(JSON.parse(raw))}catch{}
    return send(200,render(state,history,finance,csrf),'text/html; charset=utf-8');
   }
   if(req.method!=='POST'||!['/apply','/stop','/campaign','/remove'].includes(req.url))return send(404,'Not found');
   if(req.headers.origin!==origin||!/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers['content-type']||''))return send(403,'Invalid origin or content');
   const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>700*1024)return send(413,'Request too large');chunks.push(chunk)}
   const form=new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
   if(form.get('csrf')!==csrf)return send(403,'Invalid CSRF token');
   if(req.url==='/stop')await client('/api/admin/stop','POST');
   else{
    const revision=form.get('revision');if(!/^(0|[1-9]\d*)$/.test(revision||'')||!Number.isSafeInteger(Number(revision)))return send(400,'Invalid revision');
    let policy;try{if(req.url==='/apply')policy=JSON.parse(form.get('policy'));else{const state=await client('/api/admin/policy');if(state.revision!==Number(revision))return send(409,'Revision conflict');policy=editCampaign(state.policy,form,req.url==='/remove')}}catch{return send(400,'Invalid campaign or JSON')}
    await client('/api/admin/policy','PUT',{revision:Number(revision),policy});
   }
   return send(303,'','text/plain; charset=utf-8',{Location:'/'});
  }catch{return send(503,'Operation unavailable or rejected. No delivery enabled. Return to the dashboard and refresh before retrying.')}
 });
 server.requestTimeout=15000;server.headersTimeout=10000;return server;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const client=createClient({base:process.env.ARENA_ADMIN_URL||undefined,token:process.env.ARENA_ADMIN_TOKEN});
 const server=createDashboard({client,password:process.env.ARENA_DASHBOARD_PASSWORD,ledgerFile:process.env.ARENA_LEDGER_FILE});
 server.listen(Number(process.env.ARENA_DASHBOARD_PORT||8788),'127.0.0.1',()=>console.log('Private dashboard: http://127.0.0.1:'+server.address().port));
}
