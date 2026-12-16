import {ico,esc,date,money} from './ui.mjs';
import {createViews} from './views.mjs';
const $=id=>document.getElementById(id);
const groups=[["home","Início","home",["home"]],["users","Jogadores","users",["users"]],["business","Negócio","money",["finance","expenses","ads","drafts"]],["gameGroup","Jogo","game",["game","characters","summons","progression","economy"]],["more","Mais","more",["liveops","events","rewards","promos","remote","diagnostics","security"]]];
const menus=[["home","Visão geral","home"],["users","Jogadores","users"],["finance","Financeiro","money"],["ads","Publicidade","ads"],["expenses","Despesas","wallet"],["drafts","Campanhas","calendar"],["economy","Economia","wallet"],["summons","Invocações","spark"],["game","Jogabilidade","game"],["characters","Personagens","users"],["progression","Progressão","chart"],["liveops","LiveOps","calendar"],["events","Eventos","calendar"],["rewards","Recompensas","wallet"],["promos","Promoções","spark"],["remote","Configuração","shield"],["diagnostics","Diagnóstico","health"],["security","Segurança","shield"]];
const moduleFor=p=>({home:'home',users:'users',finance:'finance',expenses:'finance',ads:'commercial',drafts:'commercial',economy:'economy',game:'game',characters:'game',progression:'game',summons:'game',liveops:'liveops',events:'liveops',rewards:'liveops',promos:'liveops',remote:'liveops',diagnostics:'diagnostics',security:'commercial'}[p]||'home');
let page='home',data=null,loading=false,error='',authed=false,request=0,search='';
const cache=new Map();
let readController=null,lastVerified=0,signingOut=false,hiddenAt=0;
function clearSession(message=''){++request;readController?.abort();readController=null;cache.clear();data=null;authed=false;loading=false;lastVerified=0;error=message;render();}
const groupFor=p=>groups.find(g=>g[3].includes(p))||groups[0];
const button=(m,attr='page')=>'<button type="button" data-'+attr+'="'+m[0]+'">'+ico(m[2])+'<span>'+m[1]+'</span></button>';
$('desktopNav').innerHTML=groups.map(g=>'<div class="nav-label">'+esc(g[1].toUpperCase())+'</div>'+g[3].map(p=>button(menus.find(m=>m[0]===p))).join('')).join('');
$('mobileNav').innerHTML=groups.map(g=>button(g,'group')).join('');
$('refresh').innerHTML=ico('refresh');
function nav(){
 const g=groupFor(page);
 document.querySelectorAll('[data-page],[data-group]').forEach(x=>{const active=x.dataset.page===page||x.dataset.group===g[0];x.classList.toggle('active',active);if(active)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')});
 $('headname').textContent=menus.find(m=>m[0]===page)[1];
 $('subnav').innerHTML=g[3].length>1?g[3].map(p=>'<button type="button" class="'+(p===page?'active':'')+'" data-page="'+p+'" '+(p===page?'aria-current="page"':'')+'>'+esc(menus.find(m=>m[0]===p)[1])+'</button>').join(''):'';
 $('subnav').hidden=g[3].length===1;
}
function selectPage(next){
 if(!menus.some(m=>m[0]===next)||next===page)return;
 const old=moduleFor(page);page=next;search='';$('main').scrollTop=0;error='';
 if(old===moduleFor(page)){render();return}
 ++request;readController?.abort();loading=false;data=null;render();if(authed)refresh(true,false);
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-page],[data-group]');
 if(b){if(b.dataset.group){const g=groups.find(g=>g[0]===b.dataset.group);if(g&&!g[3].includes(page))selectPage(g[3][0]);}else selectPage(b.dataset.page);return}
 if(ev.target.closest('[data-export]'))exportCSV();
 if(ev.target.closest('[data-login]'))$('sessionBtn').click();
 const ops=ev.target.closest('[data-ops-id]');if(ops){changeOps(ops);return;}
 const archive=ev.target.closest('[data-archive]');if(archive)archiveBusiness(archive);
 const reconcile=ev.target.closest('[data-reconcile]');if(reconcile)reconcileOrder(reconcile);
});
function render(){
 nav();$('statusDot').classList.toggle('online',!!data);$('statusText').textContent=loading?'A consultar…':data?'Dados ligados':authed?'Sessão ativa':'Acesso reservado';
 $('sessionBtn').textContent=authed?'Sair':'Entrar';$('refresh').disabled=loading;
 $('exportTop').disabled=!data||!['home','users','finance','expenses','ads','drafts','economy','liveops','events','rewards','promos','remote','security'].includes(page);
 const status=loading?'A carregar dados…':data?'Atualizado '+date(data.at):authed?'Sem dados nesta secção':'Sessão necessária para dados reais';
 let msg='<div class="account-state"><i class="dot '+(data?'online':'')+'"></i><span class="state-text">'+esc(status)+'</span>'+(!authed?'<button data-login type="button">Entrar</button>':'')+'</div>';
 if(error)msg+='<div class="notice" role="status">'+esc(error)+'</div>';
 const failed=Object.entries(data?.sourceStatus||{}).filter(([,v])=>v==='error').map(([k])=>({accounts:'Contas',orders:'Compras',wallet:'Carteiras',ledger:'Movimentos',backups:'Backups',commercial:'Publicidade',telemetry:'Telemetria',business:'Negócio',gameSummary:'Análise de jogo',economySummary:'Economia agregada',liveops:'LiveOps'}[k]||k));
 if(failed.length)msg+='<div class="notice">Fontes indisponíveis: '+esc(failed.join(', '))+'. Restantes dados continuam disponíveis.</div>';
 if(data?.partial?.length)msg+='<div class="notice">Agregados parciais: '+esc(data.partial.join(', '))+'.</div>';
 const v=createViews({page,data,authed,search});
 $('content').innerHTML=msg+v.view()+'<div class="subtle">Arena Command 4.1 RC · Dados em UTC · Horas de Lisboa.</div>';
 const el=$('playerSearch');if(el)el.addEventListener('input',()=>{search=el.value;$('playerRows').innerHTML=createViews({page,data,authed,search}).playerRows()});
 document.querySelectorAll('[data-export]').forEach(b=>b.disabled=!data);
}
async function api(path,body={},signal){const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'same-origin',cache:'no-store',signal});let d;try{d=await r.json()}catch{d={error:'Resposta inválida'}}if(path==='business'&&(r.status===401||r.status===403))clearSession('Sessão terminada. Inicie sessão novamente.');return {ok:r.ok,status:r.status,d}}


let opsBusy=false;
async function saveOps(form){
 if(!authed||opsBusy)return;
 const kind=form.dataset.liveopsForm,fd=new FormData(form),status=form.querySelector('.form-status'),submit=form.querySelector('[type=submit]');
 const get=k=>String(fd.get(k)||'');
 let payload={};
 if(kind==='event')payload={type:get('type')};
 if(kind==='reward'||kind==='promo')payload={resource:get('resource'),quantity:Number(get('quantity')),limit:Number(get('limit')),...(kind==='promo'?{code:get('code').trim().toUpperCase()}:{})};
 if(kind==='config')payload={key:get('key'),value:get('value')==='true'};
 const start=get('start'),end=get('end');
 if(!start||!end||end<start){status.textContent='Verifique as datas.';return;}
 const id=form.dataset.recordId||(form.dataset.recordId=crypto.randomUUID());
 opsBusy=true;submit.disabled=true;status.textContent='A guardar…';
 try{
 const r=await api('business',{action:'liveops_create',id,kind,title:get('title'),starts_on:start,ends_on:end,payload});
 if(!r.ok){status.textContent=r.d.error||'Falha ao guardar';return}
 cache.clear();if(authed)await refresh(false);
 }catch{status.textContent='Não foi possível confirmar a gravação. Atualize antes de repetir.'}
 finally{opsBusy=false;submit.disabled=false}
}
document.addEventListener('submit',ev=>{const f=ev.target.closest('[data-liveops-form]');if(f){ev.preventDefault();saveOps(f)}});
async function changeOps(btn){
 if(!authed||opsBusy||!confirm('Alterar o estado do rascunho? Não será publicado no jogo.'))return;
 opsBusy=true;btn.disabled=true;
 try{const r=await api('business',{action:'liveops_state',id:btn.dataset.opsId,revision:Number(btn.dataset.opsRevision),state:btn.dataset.opsState});if(!r.ok){error=r.d.error;render();return}cache.clear();if(authed)await refresh(false)}
 catch{error='Não foi possível confirmar a alteração.';render()}finally{opsBusy=false;btn.disabled=false}
}

let businessBusy=false;
async function saveBusiness(form){
 if(!authed||businessBusy)return;
 const kind=form.dataset.businessForm,fd=new FormData(form),status=form.querySelector('.form-status'),submit=form.querySelector('[type=submit]');
 const amount=String(fd.get('amount')||'');
 if(!/^\d+(?:\.\d{1,2})?$/.test(amount)){status.textContent='Introduza um valor com até duas casas decimais.';return;}
 const [whole,frac='']=amount.split('.'), cents=Number(whole)*100+Number(frac.padEnd(2,'0'));
 const start=String(fd.get('start')||''),end=kind==='campaign'?String(fd.get('end')||''):null;
 if(!Number.isSafeInteger(cents)||cents<0||cents>100000000||(kind==='expense'&&cents===0)||(end&&end<start)){status.textContent='Verifique os valores e as datas.';return;}
 const id=form.dataset.recordId||(form.dataset.recordId=crypto.randomUUID());
 businessBusy=true;submit.disabled=true;status.textContent='A guardar…';
 try{
 const r=await api('business',{action:'business_create',id,kind,title:String(fd.get('title')||''),category:kind==='expense'?String(fd.get('category')):'sponsor',amount_cents:cents,start_date:start,end_date:end});
 if(!r.ok){status.textContent=r.d.error||'Falha ao guardar';return}
 cache.clear();if(authed)await refresh(false);
 }catch{status.textContent='Não foi possível confirmar a gravação. Atualize antes de repetir.'}
 finally{businessBusy=false;submit.disabled=false}
}
document.addEventListener('submit',ev=>{const f=ev.target.closest('[data-business-form]');if(f){ev.preventDefault();saveBusiness(f)}});
async function archiveBusiness(btn){
 if(!authed||businessBusy||!confirm('Arquivar este registo? O histórico será preservado.'))return;
 businessBusy=true;btn.disabled=true;
 try{const r=await api('business',{action:'business_archive',id:btn.dataset.archive});if(!r.ok){error=r.d.error;render();return}cache.clear();if(authed)await refresh(false)}
 catch{error='Não foi possível confirmar o arquivo.';render()}finally{businessBusy=false;btn.disabled=false}
}
async function reconcileOrder(btn){
 if(!authed||businessBusy)return;
 const result=$('stripeResult');if(!result)return;businessBusy=true;btn.disabled=true;result.textContent='A verificar no Stripe…';result.scrollIntoView({block:'nearest'});
 try{const r=await api('business',{action:'stripe_reconcile',id:btn.dataset.reconcile});if(!r.ok){result.textContent=r.d.error;return}
 const d=r.d;const fmt=x=>d.currency?.toLowerCase()==='eur'?money(x):String(x??'—')+' unidades mínimas '+String(d.currency||'');
 result.textContent='Pagamento: '+d.paymentStatus+' · Encomenda: '+d.orderStatus+' · Valor: '+fmt(d.amount)+' · Reembolsado: '+fmt(d.refunded)+' · Taxas EUR: '+money(d.fee)+' · Líquido da cobrança EUR (antes de reembolsos posteriores): '+money(d.net);
 }catch{result.textContent='Não foi possível consultar o Stripe.'}finally{businessBusy=false;btn.disabled=false}
}

async function refresh(silent=false,force=true){
 if(signingOut)return;readController?.abort();const controller=new AbortController();readController=controller;
 const seq=++request,mod=moduleFor(page),days=Number($('period').value),key=mod+':'+days;
 const saved=cache.get(key);if(authed&&saved&&Date.now()-saved.time<60000&&Date.now()-lastVerified<60000&&!force){data=saved.data;loading=false;error='';render();return}
 if(!saved)data=null;else data=saved.data;
 loading=true;if(!silent)error='';render();
 try{const r=await api('snapshot',{days,module:mod},controller.signal);if(seq!==request)return;
 if(r.ok){data=r.d;authed=true;lastVerified=Date.now();cache.set(key,{data,time:lastVerified});error=''}
 else if(r.status===401||r.status===403){clearSession(silent&&r.status===401?'':r.d.error||'Sessão indisponível')}
 else{error=r.d.error||'Falha na ligação';if(saved)error+=' · A mostrar a última leitura deste período.'}
 }catch{if(seq===request)error='Ligação indisponível.'+(saved?' A mostrar a última leitura.':'')}
 finally{if(seq===request){loading=false;render()}}
}
$('period').addEventListener('change',()=>{if(authed)refresh();else render()});$('refresh').addEventListener('click',()=>refresh());$('sessionBtn').addEventListener('click',async()=>{if(signingOut)return;if(!authed){$('loginError').textContent='';$('login').showModal();return}signingOut=true;clearSession();try{const r=await api('logout');if(!r.ok)throw Error('logout')}catch{error='Não foi possível confirmar o fim da sessão no servidor. Tente novamente antes de fechar.';render()}finally{signingOut=false}});
$('cancelLogin').addEventListener('click',()=>$('login').close());$('login').addEventListener('close',()=>{$('password').value='';$('loginError').textContent=''});$('loginForm').addEventListener('submit',async ev=>{ev.preventDefault();$('submitLogin').disabled=true;$('loginError').textContent='A validar…';try{const r=await api('login',{email:$('email').value.trim(),password:$('password').value});if(!r.ok){$('loginError').textContent=r.d.error;return}authed=true;$('login').close();await refresh()}catch{$('loginError').textContent='Ligação indisponível.'}finally{$('password').value='';$('submitLogin').disabled=false}});
$('recoverPassword').addEventListener('click',async()=>{const email=$('email').value.trim();if(!$('email').checkValidity()||!email){$('email').reportValidity();return}$('recoverPassword').disabled=true;$('loginError').textContent='A solicitar recuperação…';try{const r=await api('recover',{email});$('loginError').textContent=r.ok?'Pedido enviado. Consulte o e-mail e o spam.':r.d.error||'Não foi possível enviar o pedido.'}catch{$('loginError').textContent='Ligação indisponível.'}finally{$('recoverPassword').disabled=false}});
function exportCSV(){if(!data)return;const x=page==='users'?data.accounts?.rows:page==='finance'?data.finance?.rows:page==='expenses'?data.business?.expenses:page==='drafts'?data.business?.drafts:['liveops','events','rewards','promos','remote'].includes(page)?data.liveops?.items?.filter(x=>page==='liveops'||x.kind===({events:'event',rewards:'reward',promos:'promo',remote:'config'}[page])).map(({id,kind,title,starts_on,ends_on,state,revision,payload})=>({id,kind,title,starts_on,ends_on,state,revision,payload:JSON.stringify(payload)})):page==='economy'?data.economy?.resources:page==='ads'?data.commercial?.campaigns:page==='security'?data.commercial?.history:data.series;if(!x?.length){error='Não existem registos para exportar.';render();return}const cols=Object.keys(x[0]);const val=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};const csv='\ufeff'+cols.map(val).join(';')+'\r\n'+x.map(r=>cols.map(k=>val(r[k])).join(';')).join('\r\n');const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=u;link.download='arena-command-'+page+'-'+new Date().toISOString().slice(0,10)+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('exportTop').addEventListener('click',exportCSV);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){hiddenAt=Date.now();return;}
 if(authed&&Date.now()-hiddenAt>=30*60000){clearSession('Sessão bloqueada por inatividade. Inicie sessão novamente.');api('logout').catch(()=>{});}
 else if(authed&&Date.now()-lastVerified>=60000&&!document.querySelector('dialog[open],form:focus-within')&&!opsBusy&&!businessBusy)refresh(true);
});
window.addEventListener('pagehide',()=>{readController?.abort();cache.clear();data=null;});
window.addEventListener('pageshow',ev=>{if(ev.persisted){clearSession();refresh(true);}});
render();
const hashParams=new URLSearchParams(location.hash.slice(1));let setupToken=hashParams.get('access_token');const authType=hashParams.get('type');
if(location.hash)history.replaceState(null,'',location.pathname+location.search);
if(setupToken&&['invite','recovery'].includes(authType)){
 $('setupPassword').showModal();
}else{setupToken=null;if(hashParams.get('error')){error='O link de ativação expirou ou já foi utilizado. Solicite um novo link.';render()}else refresh(true);}
$('cancelSetup').addEventListener('click',()=>$('setupPassword').close());
$('setupPassword').addEventListener('close',()=>{setupToken=null;$('newPassword').value='';$('repeatPassword').value='';});
$('setupForm').addEventListener('submit',async ev=>{ev.preventDefault();const p=$('newPassword').value;if(p!==$('repeatPassword').value){$('setupMessage').textContent='As palavras-passe não coincidem.';return}if(!setupToken)return;$('savePassword').disabled=true;try{const r=await api('set-password',{accessToken:setupToken,password:p});if(!r.ok){$('setupMessage').textContent=r.d.error;return}$('setupPassword').close();$('login').showModal();$('loginError').textContent='Palavra-passe definida. Inicie sessão.';}catch{$('setupMessage').textContent='Não foi possível contactar o servidor.'}finally{$('savePassword').disabled=false}});


