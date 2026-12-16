import {ico,esc,date,money} from './ui.mjs';
import {createViews} from './views.mjs';
const $=id=>document.getElementById(id);
import {groups,menus,moduleFor,findMenus,reportRows,csvText} from './workspace.mjs';
let page='home',data=null,loading=false,error='',authed=false,request=0,search='',navPage='',auditWarning=false;
const cache=new Map();
let readController=null,lastVerified=0,signingOut=false,hiddenAt=0,loginBusy=false,logoutPending=false,idleTimer=null;
function armPrivacyTimer(){clearTimeout(idleTimer);idleTimer=setTimeout(()=>{if(!authed)return;++request;readController?.abort();cache.clear();data=null;loading=false;lastVerified=0;error='Dados ocultados por inatividade. Atualize para revalidar a sessão.';render()},30*60000);}
function clearSession(message=''){auditWarning=false;clearTimeout(idleTimer);++request;readController?.abort();readController=null;cache.clear();data=null;authed=false;loading=false;lastVerified=0;error=message;render();}
const groupFor=p=>groups.find(g=>g[3].includes(p))||groups[0];
const button=(m,attr='page')=>'<button type="button" data-'+attr+'="'+m[0]+'">'+ico(m[2])+'<span>'+m[1]+'</span></button>';
$('desktopNav').innerHTML=groups.map(g=>'<div class="nav-label">'+esc(g[1].toUpperCase())+'</div>'+g[3].map(p=>button(menus.find(m=>m[0]===p))).join('')).join('');
$('mobileNav').innerHTML=groups.map(g=>button(g,'group')).join('');
$('refresh').innerHTML=ico('refresh');
function nav(){
 const g=groupFor(page);
 if(navPage===page)return;navPage=page;document.querySelector('.shell').dataset.area=g[0];
 document.querySelectorAll('[data-page],[data-group]').forEach(x=>{const active=x.dataset.page===page||x.dataset.group===g[0];x.classList.toggle('active',active);if(active)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')});
 $('headname').textContent=menus.find(m=>m[0]===page)[1];document.querySelector('.breadcrumb').textContent='ARENA / '+g[1].toUpperCase();
 $('subnav').innerHTML=g[3].length>1?g[3].map(p=>'<button type="button" class="'+(p===page?'active':'')+'" data-page="'+p+'" '+(p===page?'aria-current="page"':'')+'>'+esc(menus.find(m=>m[0]===p)[1])+'</button>').join(''):'';
 $('subnav').hidden=g[3].length===1;
 const active=$('subnav').querySelector('.active');if(active&&!$('subnav').hidden){const l=active.offsetLeft-$('subnav').offsetLeft;if(l<$('subnav').scrollLeft||l+active.offsetWidth>$('subnav').scrollLeft+$('subnav').clientWidth)$('subnav').scrollLeft=Math.max(0,l-8);}
}
function selectPage(next){
 if(!menus.some(m=>m[0]===next)||next===page)return;
 const old=moduleFor(page);page=next;search='';$('main').scrollTop=0;error='';
 if(old===moduleFor(page)){render();return}
 const checking=loading;++request;readController?.abort();loading=false;data=null;render();if(authed||checking)refresh(true,false);
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-page],[data-group]');
 if(b){if($('menuSearch').open)$('menuSearch').close();if(b.dataset.group){const g=groups.find(g=>g[0]===b.dataset.group);if(g&&!g[3].includes(page))selectPage(g[3][0]);}else selectPage(b.dataset.page);return}
 if(ev.target.closest('[data-export]'))exportCSV();
 if(ev.target.closest('[data-login]'))$('sessionBtn').click();
 const ops=ev.target.closest('[data-ops-id]');if(ops){changeOps(ops);return;}
 const archive=ev.target.closest('[data-archive]');if(archive)archiveBusiness(archive);
 const reconcile=ev.target.closest('[data-reconcile]');if(reconcile)reconcileOrder(reconcile);
});
function render(){
 nav();$('statusDot').classList.toggle('online',!!data);$('statusText').textContent=loading?'A consultar…':data?'Dados ligados':authed?'Sessão ativa':'Acesso reservado';
 $('sessionBtn').textContent=logoutPending?'Terminar sessão':authed?'Sair':'Entrar';$('sessionBtn').disabled=signingOut||loginBusy;$('refresh').disabled=loading;
 $('exportTop').disabled=!reportRows(page,data)?.length;
 const status=loading?'A carregar dados…':data?'Atualizado '+date(data.at):authed?'Sem dados nesta secção':'Sessão necessária para dados reais';
 let msg='<div class="account-state"><i class="dot '+(data?'online':'')+'"></i><span class="state-text">'+esc(status)+'</span>'+(!authed?'<button data-login type="button">Entrar</button>':'')+'</div>';
 if(error)msg+='<div class="notice" role="status">'+esc(error)+'</div>';
 if(authed&&auditWarning)msg+='<div class="notice" role="status">Uma operação pode ter sido concluída sem registo de auditoria. Confirme o resultado no histórico antes de repetir.</div>';
 const failed=Object.entries(data?.sourceStatus||{}).filter(([,v])=>v==='error').map(([k])=>({accounts:'Contas',orders:'Compras',wallet:'Carteiras',ledger:'Movimentos',backups:'Backups',commercial:'Publicidade',telemetry:'Telemetria',business:'Negócio',gameSummary:'Análise de jogo',economySummary:'Economia agregada',liveops:'LiveOps',cloud:'Arena Cloud56',nativeTelemetry:'Telemetria nativa Cloud56',reviews:'Auditoria de contas',cloudPlayers:'Perfis detalhados',adReports:'Relatórios publicitários',playerAnalytics:'Atividade e retenção',securityAudit:'Auditoria de segurança',betaSupport:'Suporte privado'}[k]||k));
 if(failed.length)msg+='<div class="notice">Fontes indisponíveis: '+esc(failed.join(', '))+'. Restantes dados continuam disponíveis.</div>';
 if(data?.partial?.length)msg+='<div class="notice">Agregados parciais: '+esc(data.partial.join(', '))+'.</div>';
 const v=createViews({page,data,authed,search});
 $('content').innerHTML=msg+v.view()+'<div class="subtle">Arena Command 7.0 RC2 · Dados em UTC · Horas de Lisboa.</div>';
 const er=$('economyResource');if(er)er.addEventListener('change',()=>{$('economyDaily').innerHTML=createViews({page,data,authed,search}).economyDaily(er.value)});
 const lr=$('ledgerResource'),ld=$('ledgerDirection');if(lr&&ld){const update=()=>{$('ledgerRows').innerHTML=createViews({page,data,authed,search}).ledgerRows(lr.value,ld.value)};lr.addEventListener('change',update);ld.addEventListener('change',update);}
 const fs=$('financeSearch'),ft=$('financeStatus');if(fs&&ft){const update=()=>{$('financeRows').innerHTML=createViews({page,data,authed,search}).financeRows(fs.value,ft.value)};fs.addEventListener('input',update);ft.addEventListener('change',update);}
 const cloudSearch=$('cloudPlayerSearch'),cloudSort=$('cloudPlayerSort');if(cloudSearch&&cloudSort){const update=()=>{$('cloudPlayerRows').innerHTML=createViews({page,data,authed,search}).cloudPlayerRows(cloudSearch.value,cloudSort.value)};cloudSearch.addEventListener('input',update);cloudSort.addEventListener('change',update);}
 const el=$('playerSearch');if(el)el.addEventListener('input',()=>{search=el.value;$('playerRows').innerHTML=createViews({page,data,authed,search}).playerRows()});
 document.querySelectorAll('[data-export]').forEach(b=>b.disabled=!reportRows(page,data)?.length);
}
async function api(path,body={},signal){const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'same-origin',cache:'no-store',signal});let d;try{d=await r.json()}catch{d={error:'Resposta inválida'}}if(path==='business'&&(r.status===401||r.status===403))clearSession('Sessão terminada. Inicie sessão novamente.');else if((path==='business'||path==='login')&&d.auditWarning===true){auditWarning=true;}return {ok:r.ok,status:r.status,d}}


let opsBusy=false;
async function saveOps(form){
 if(!authed||opsBusy)return;
 const kind=form.dataset.liveopsForm,fd=new FormData(form),status=form.querySelector('.form-status'),submit=form.querySelector('[type=submit]');
 const get=k=>String(fd.get(k)||'');
 let payload={};
 if(kind==='event')payload={type:get('type')};
 if(kind==='notification')payload={segment:get('segment'),channel:get('channel'),message:get('message').trim()};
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

let reviewBusy=false;
document.addEventListener('submit',async ev=>{
 const f=ev.target.closest('[data-review-uid]');if(!f)return;ev.preventDefault();
 if(!authed||reviewBusy)return;
 const uid=Number(f.dataset.reviewUid),fd=new FormData(f),decision=String(fd.get('decision')),category=String(fd.get('category')),s=f.querySelector('.form-status'),b=f.querySelector('button');
 if(!confirm('Registar esta decisão interna? Não altera a conta no jogo.'))return;
 const signature=decision+':'+category;
 if(f.dataset.signature!==signature){f.dataset.recordId=crypto.randomUUID();f.dataset.signature=signature;}
 reviewBusy=true;b.disabled=true;s.textContent='A registar…';
 try{const r=await api('business',{action:'review_add',id:f.dataset.recordId,uid,decision,category});if(!r.ok){s.textContent=r.d.error||'Falha no registo.';return}cache.clear();if(authed)await refresh(false)}
 catch{s.textContent='Registo não confirmado. Atualize antes de repetir.'}finally{reviewBusy=false;b.disabled=false}
});
let adBusy=false;
document.addEventListener('submit',async ev=>{
 const f=ev.target.closest('[data-ad-report]');if(!f)return;ev.preventDefault();if(!authed||adBusy)return;
 const fd=new FormData(f),s=f.querySelector('.form-status'),b=f.querySelector('button'),v=k=>String(fd.get(k)||'').trim(),opt=k=>v(k)===''?null:Number(v(k));
 const amount=v('revenue');if(!/^\d+(?:\.\d{1,2})?$/.test(amount)){s.textContent='Receita inválida.';return}
 const [w,c='']=amount.split('.'),payload={action:f.dataset.reportId?'ad_report_correct':'ad_report_add',...(f.dataset.reportId?{report_id:f.dataset.reportId,revision:Number(f.dataset.revision),reason:v('reason')}:{report_date:v('report_date'),provider:v('provider'),placement:v('placement')}),impressions:Number(v('impressions')),clicks:Number(v('clicks')),requests:opt('requests'),filled:opt('filled'),completed:opt('completed'),revenue_cents:Number(w)*100+Number(c.padEnd(2,'0'))};
 if(!confirm(f.dataset.reportId?'Guardar correção auditada deste relatório?':'Guardar relatório manual? Confirme que não duplica outros relatórios.'))return;
 const signature=JSON.stringify(payload);if(f.dataset.signature!==signature){f.dataset.recordId=crypto.randomUUID();f.dataset.signature=signature;}
 adBusy=true;b.disabled=true;s.textContent='A guardar…';try{const r=await api('business',{...payload,id:f.dataset.recordId});if(!r.ok){s.textContent=r.d.error||'Falha no relatório.';return}cache.clear();if(authed)await refresh(false)}catch{s.textContent='Não confirmado. Atualize antes de repetir.'}finally{adBusy=false;b.disabled=false}
});
async function refresh(silent=false,force=true){
 if(signingOut||loginBusy||logoutPending)return;readController?.abort();const controller=new AbortController();readController=controller;
 const seq=++request,mod=moduleFor(page),days=Number($('period').value),key=mod+':'+days;
 const saved=cache.get(key);if(authed&&saved&&Date.now()-saved.time<60000&&Date.now()-lastVerified<60000&&!force){data=saved.data;loading=false;error='';render();return}
 const usable=saved&&Date.now()-saved.time<60000&&Date.now()-lastVerified<60000;
 data=usable?saved.data:null;
 loading=true;if(!silent)error='';render();
 try{const r=await api('snapshot',{days,module:mod},controller.signal);if(seq!==request)return;
 if(r.ok){data=r.d;authed=true;lastVerified=Date.now();armPrivacyTimer();cache.set(key,{data,time:lastVerified});error=''}
 else if(r.status===401||r.status===403){clearSession(silent&&r.status===401?'':r.d.error||'Sessão indisponível')}
 else{error=r.d.error||'Falha na ligação';if(usable)error+=' · A mostrar a última leitura deste período.'}
 }catch{if(seq===request)error='Ligação indisponível.'+(usable?' A mostrar a última leitura.':'')}
 finally{if(seq===request){loading=false;render()}}
}
$('period').addEventListener('change',()=>{if(authed)refresh();else render()});$('refresh').addEventListener('click',()=>refresh());$('sessionBtn').addEventListener('click',async()=>{if(signingOut||loginBusy)return;if(!authed&&!logoutPending){$('loginError').textContent='';$('login').showModal();return}signingOut=true;logoutPending=true;clearSession();try{const r=await api('logout');if(!r.ok)throw Error('logout');logoutPending=false}catch{error='Não foi possível confirmar o fim da sessão. Carregue novamente em Terminar sessão.';}finally{signingOut=false;render()}});
$('cancelLogin').addEventListener('click',()=>{if(!loginBusy)$('login').close()});$('login').addEventListener('cancel',ev=>{if(loginBusy)ev.preventDefault()});$('login').addEventListener('close',()=>{$('password').value='';$('rememberSession').checked=false;$('loginError').textContent=''});$('loginForm').addEventListener('submit',async ev=>{ev.preventDefault();if(loginBusy||signingOut||logoutPending)return;loginBusy=true;++request;readController?.abort();loading=false;for(const k of ['submitLogin','cancelLogin','recoverPassword'])$(k).disabled=true;$('loginError').textContent='A validar…';try{const r=await api('login',{email:$('email').value.trim(),password:$('password').value,remember:$('rememberSession').checked});if(!r.ok){$('loginError').textContent=r.d.error;return}authed=true;loginBusy=false;$('login').close();await refresh()}catch{$('loginError').textContent='Ligação indisponível.'}finally{loginBusy=false;$('password').value='';for(const k of ['submitLogin','cancelLogin','recoverPassword'])$(k).disabled=false;render()}});
$('recoverPassword').addEventListener('click',async()=>{if(loginBusy)return;const email=$('email').value.trim();if(!$('email').checkValidity()||!email){$('email').reportValidity();return}$('recoverPassword').disabled=true;$('loginError').textContent='A solicitar recuperação…';try{const r=await api('recover',{email});$('loginError').textContent=r.ok?'Pedido enviado. Consulte o e-mail e o spam.':r.d.error||'Não foi possível enviar o pedido.'}catch{$('loginError').textContent='Ligação indisponível.'}finally{$('recoverPassword').disabled=false}});
function exportCSV(){const csv=csvText(reportRows(page,data));if(!csv){error='Não existem registos para exportar.';render();return}const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=u;link.download='arena-command-'+page+'-'+new Date().toISOString().slice(0,10)+'.csv';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(u),3000)}
function showMenuResults(){const results=findMenus($('menuQuery').value);$('menuResults').innerHTML=results.length?results.map(m=>'<button type="button" class="menu-result" data-page="'+m[0]+'">'+ico(m[2])+'<span>'+esc(m[1])+'<small>'+esc(groupFor(m[0])[1])+'</small></span></button>').join(''):'<p class="empty">Nenhum menu encontrado.</p>'}
function openMenuSearch(){if($('login').open||$('setupPassword').open||$('menuSearch').open)return;$('menuQuery').value='';showMenuResults();$('menuSearch').showModal();$('menuQuery').focus()}
$('openSearch').addEventListener('click',openMenuSearch);
$('closeSearch').addEventListener('click',()=>$('menuSearch').close());
$('menuQuery').addEventListener('input',showMenuResults);
document.addEventListener('keydown',ev=>{if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k'){ev.preventDefault();openMenuSearch()}});
$('exportTop').addEventListener('click',exportCSV);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){hiddenAt=Date.now();return;}
 if(authed&&hiddenAt&&Date.now()-hiddenAt>=30*60000){cache.clear();data=null;refresh(true);}
 else if(authed&&Date.now()-lastVerified>=60000&&!document.querySelector('dialog[open],form:focus-within')&&!opsBusy&&!businessBusy)refresh(true);
});
window.addEventListener('pagehide',()=>{clearTimeout(idleTimer);++request;readController?.abort();cache.clear();data=null;authed=false;loading=false;lastVerified=0;render();});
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


