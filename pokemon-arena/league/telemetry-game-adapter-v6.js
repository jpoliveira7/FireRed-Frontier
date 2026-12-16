// Optional Cloud56 statistics, inside the authenticated account closure.
function installTelemetryPreviewV6({getSession,base,dialog,cloud56}){
 const host=document.createElement('div'),label=document.createElement('label'),check=document.createElement('input'),status=document.createElement('p'),revoke=document.createElement('button');
 revoke.type='button';revoke.textContent='Desativar e eliminar estatísticas';revoke.hidden=true;
 check.type='checkbox';check.disabled=true;label.append(check,document.createTextNode(' Partilhar estatísticas de utilização (opcional)'));status.textContent='Opcional. Associa ao ID Cloud56 sessões, duração aproximada, resultados PvE e raridade das invocações. Retenção de 90 dias. Pode retirar o consentimento e eliminar os eventos anteriores. Não recolhe mensagens, palavras-passe nem gravações.';
 status.setAttribute('role','status');host.append(label,status,revoke);host.hidden=true;dialog.querySelector('#connected54').append(host);
 let token=null,collector=null,generation=0,changing=false,checking=false,loaded=false;
 function dispose(){generation++;collector?.clear();collector=null;token=null;loaded=false;changing=false;checking=false;check.checked=false;check.indeterminate=false;check.disabled=true;revoke.hidden=true;host.hidden=true;}
 async function sync(){
  const s=getSession();
  if(!cloud56||!s||s.demo||!s.token){dispose();return;}
  if(s.token===token&&collector){if(checking||changing||loaded)return;}
  else{
   dispose();token=s.token;
   const bound=token;
   collector=createTelemetryClient({version:'73.0.1',request:async(path,{method,body})=>{
    if(getSession()?.token!==bound)throw Error('Conta alterada');
    const r=await fetch(base+path,{method,credentials:'omit',cache:'no-store',redirect:'error',headers:{Authorization:'Bearer '+bound,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,keepalive:method==='POST'&&!!body,signal:AbortSignal.timeout(8000)});
    if(!r.ok)throw Error('Estatísticas indisponíveis');
    return r.json();
   }});
  }
  const gen=generation,c=collector;checking=true;host.hidden=false;check.disabled=true;
  const enabled=await c.loadConsent();
  if(gen!==generation)return;
  checking=false;loaded=true;check.checked=enabled;check.indeterminate=!c.consentKnown;check.disabled=!c.consentKnown;revoke.hidden=c.consentKnown;
  status.textContent=!c.consentKnown?'Preferência não confirmada; recolha local parada. Tenta novamente ou desativa a partilha.':enabled?'Partilha ativa neste perfil. Podes retirar o consentimento.':'Partilha desativada. Podes ativá-la ou mantê-la desligada.';
  if(enabled&&!document.hidden)c.startSession();
 }
 async function change(desired){
  if(changing||checking||!collector)return;
  const c=collector,gen=generation;changing=true;check.disabled=true;
  const ok=await c.setConsent(desired);
  if(gen!==generation)return;
  changing=false;check.disabled=!c.consentKnown;check.indeterminate=!c.consentKnown;check.checked=c.enabled;revoke.hidden=c.consentKnown;
  status.textContent=ok?(desired?'Partilha ativa.':'Partilha desativada e eventos anteriores removidos.'):'Alteração não confirmada. A recolha local está parada; tenta novamente.';
  if(ok&&desired&&!document.hidden)c.startSession();
 }
 check.onchange=()=>{void change(check.checked)};revoke.onclick=()=>{void change(false)};
 function current(){if(!collector||getSession()?.token!==token){dispose();return null;}return collector;}
 const modeOf=m=>m==='training'?'training':m==='survival'?'infinite':['story','gym','liga','route','masterstory'].includes(m)?'campaign':['ranked339','tournament','bossrush','elite','master'].includes(m)?'challenge':['daily64','weekly'].includes(m)?'event':'pve';
 const api={sync,dispose,battle(m,outcome,seconds){try{const c=current();if(c)c.battle(modeOf(m),outcome,Math.min(14400000,Math.max(0,Math.round(Number(seconds)*1000))))}catch{}},summons(items){try{const c=current();if(c&&Array.isArray(items))for(const item of items){const rank=String(item.rank||'').toLowerCase();if(['r','sr','ssr','lr','legend'].includes(rank))c.summon(rank)}}catch{}},step(name){try{current()?.step(name)}catch{}}};
 document.addEventListener('visibilitychange',()=>{const c=current();if(!c?.enabled)return;if(document.hidden){c.endSession();void c.flush()}else c.startSession()});
 window.addEventListener('pagehide',()=>{const c=current();if(c?.enabled){c.endSession();void c.flush()}});
 setInterval(()=>{try{const c=current();if(c?.enabled&&!document.hidden)void c.flush()}catch{}},30000);
 return api;
}
