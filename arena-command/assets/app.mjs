import {ico,esc,date} from './ui.mjs';
import {createViews} from './views.mjs';
const $=id=>document.getElementById(id);
const groups=[["home","Início","home",["home"]],["users","Jogadores","users",["users"]],["business","Negócio","money",["finance","ads"]],["gameGroup","Jogo","game",["game","summons","economy"]],["more","Mais","more",["liveops","diagnostics","security"]]];
const menus=[["home","Visão geral","home"],["users","Jogadores","users"],["finance","Financeiro","money"],["ads","Publicidade","ads"],["economy","Economia","wallet"],["summons","Invocações","spark"],["game","Jogabilidade","game"],["liveops","LiveOps","calendar"],["diagnostics","Diagnóstico","health"],["security","Segurança","shield"]];
const moduleFor=p=>({home:'home',users:'users',finance:'finance',ads:'commercial',economy:'economy',game:'game',summons:'game',liveops:'commercial',diagnostics:'diagnostics',security:'commercial'}[p]||'home');
let page='home',data=null,loading=false,error='',authed=false,request=0,search='';
const cache=new Map();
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
 ++request;loading=false;data=null;render();if(authed)refresh(true,false);
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-page],[data-group]');
 if(b){if(b.dataset.group){const g=groups.find(g=>g[0]===b.dataset.group);if(g&&!g[3].includes(page))selectPage(g[3][0]);}else selectPage(b.dataset.page);return}
 if(ev.target.closest('[data-export]'))exportCSV();
 if(ev.target.closest('[data-login]'))$('sessionBtn').click();
});
function render(){
 nav();$('statusDot').classList.toggle('online',!!data);$('statusText').textContent=loading?'A consultar…':data?'Dados ligados':authed?'Sessão ativa':'Acesso reservado';
 $('sessionBtn').textContent=authed?'Sair':'Entrar';$('refresh').disabled=loading;
 $('exportTop').disabled=!data||!['home','users','finance','ads','economy','liveops','security'].includes(page);
 const status=loading?'A carregar dados…':data?'Atualizado '+date(data.at):authed?'Sem dados nesta secção':'Sessão necessária para dados reais';
 let msg='<div class="account-state"><i class="dot '+(data?'online':'')+'"></i><span class="state-text">'+esc(status)+'</span>'+(!authed?'<button data-login type="button">Entrar</button>':'')+'</div>';
 if(error)msg+='<div class="notice" role="status">'+esc(error)+'</div>';
 const failed=Object.entries(data?.sourceStatus||{}).filter(([,v])=>v==='error').map(([k])=>({accounts:'Contas',orders:'Compras',wallet:'Carteiras',ledger:'Movimentos',backups:'Backups',commercial:'Publicidade',telemetry:'Telemetria'}[k]||k));
 if(failed.length)msg+='<div class="notice">Fontes indisponíveis: '+esc(failed.join(', '))+'. Restantes dados continuam disponíveis.</div>';
 if(data?.partial?.length)msg+='<div class="notice">Agregados parciais: '+esc(data.partial.join(', '))+'.</div>';
 const v=createViews({page,data,authed,search});
 $('content').innerHTML=msg+v.view()+'<div class="subtle">Arena Command 2.2 RC · Dados em UTC · Horas de Lisboa.</div>';
 const el=$('playerSearch');if(el)el.addEventListener('input',()=>{search=el.value;$('playerRows').innerHTML=createViews({page,data,authed,search}).playerRows()});
 document.querySelectorAll('[data-export]').forEach(b=>b.disabled=!data);
}
async function api(path,body={}){const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'same-origin',cache:'no-store'});let d;try{d=await r.json()}catch{d={error:'Resposta inválida'}}return {ok:r.ok,status:r.status,d}}
async function refresh(silent=false,force=true){
 const seq=++request,mod=moduleFor(page),days=Number($('period').value),key=mod+':'+days;
 const saved=cache.get(key);if(saved&&Date.now()-saved.time<60000&&!force){data=saved.data;loading=false;error='';render();return}
 if(!saved)data=null;else data=saved.data;
 loading=true;if(!silent)error='';render();
 try{const r=await api('snapshot',{days,module:mod});if(seq!==request)return;
 if(r.ok){data=r.d;authed=true;cache.set(key,{data,time:Date.now()});error=''}
 else if(r.status===401||r.status===403){data=null;authed=false;cache.clear();error=silent&&r.status===401?'':r.d.error||'Sessão indisponível'}
 else{error=r.d.error||'Falha na ligação';if(saved)error+=' · A mostrar a última leitura deste período.'}
 }catch{if(seq===request)error='Ligação indisponível.'+(saved?' A mostrar a última leitura.':'')}
 finally{if(seq===request){loading=false;render()}}
}
$('period').addEventListener('change',()=>{if(authed)refresh();else render()});$('refresh').addEventListener('click',()=>refresh());$('sessionBtn').addEventListener('click',async()=>{if(!authed){$('loginError').textContent='';$('login').showModal();return}++request;cache.clear();data=null;authed=false;loading=false;error='';render();try{await api('logout')}catch{error='Não foi possível terminar a sessão no servidor. Feche o navegador.';render()}});
$('cancelLogin').addEventListener('click',()=>$('login').close());$('login').addEventListener('close',()=>{$('password').value='';$('loginError').textContent=''});$('loginForm').addEventListener('submit',async ev=>{ev.preventDefault();$('submitLogin').disabled=true;$('loginError').textContent='A validar…';try{const r=await api('login',{email:$('email').value.trim(),password:$('password').value});if(!r.ok){$('loginError').textContent=r.d.error;return}authed=true;$('login').close();await refresh()}catch{$('loginError').textContent='Ligação indisponível.'}finally{$('password').value='';$('submitLogin').disabled=false}});
$('recoverPassword').addEventListener('click',async()=>{const email=$('email').value.trim();if(!$('email').checkValidity()||!email){$('email').reportValidity();return}$('recoverPassword').disabled=true;$('loginError').textContent='A solicitar recuperação…';try{const r=await api('recover',{email});$('loginError').textContent=r.ok?'Pedido enviado. Consulte o e-mail e o spam.':r.d.error||'Não foi possível enviar o pedido.'}catch{$('loginError').textContent='Ligação indisponível.'}finally{$('recoverPassword').disabled=false}});
function exportCSV(){if(!data)return;const x=page==='users'?data.accounts?.rows:page==='finance'?data.finance?.rows:page==='economy'?data.economy?.resources:page==='ads'||page==='liveops'?data.commercial?.campaigns:page==='security'?data.commercial?.history:data.series;if(!x?.length){error='Não existem registos para exportar.';render();return}const cols=Object.keys(x[0]);const val=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};const csv='\ufeff'+cols.map(val).join(';')+'\r\n'+x.map(r=>cols.map(k=>val(r[k])).join(';')).join('\r\n');const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=u;link.download='arena-command-'+page+'-'+new Date().toISOString().slice(0,10)+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('exportTop').addEventListener('click',exportCSV);render();
const hashParams=new URLSearchParams(location.hash.slice(1));let setupToken=hashParams.get('access_token');const authType=hashParams.get('type');
if(location.hash)history.replaceState(null,'',location.pathname+location.search);
if(setupToken&&['invite','recovery'].includes(authType)){
 $('setupPassword').showModal();
}else{setupToken=null;if(hashParams.get('error')){error='O link de ativação expirou ou já foi utilizado. Solicite um novo link.';render()}else refresh(true);}
$('cancelSetup').addEventListener('click',()=>$('setupPassword').close());
$('setupPassword').addEventListener('close',()=>{setupToken=null;$('newPassword').value='';$('repeatPassword').value='';});
$('setupForm').addEventListener('submit',async ev=>{ev.preventDefault();const p=$('newPassword').value;if(p!==$('repeatPassword').value){$('setupMessage').textContent='As palavras-passe não coincidem.';return}if(!setupToken)return;$('savePassword').disabled=true;try{const r=await api('set-password',{accessToken:setupToken,password:p});if(!r.ok){$('setupMessage').textContent=r.d.error;return}$('setupPassword').close();$('login').showModal();$('loginError').textContent='Palavra-passe definida. Inicie sessão.';}catch{$('setupMessage').textContent='Não foi possível contactar o servidor.'}finally{$('savePassword').disabled=false}});


