import {createTelemetryClient} from './collector-v6.mjs';
const CLOUD='https://pokemon-arena-cloud56.onrender.com';
export function createLifecycle({request,version,onState=()=>{},visible=()=>true,uuid,clock}){
 let active=null,client=null,revision=0,busy=false,available=false,withdrawalPending=false;
 const report=()=>onState({connected:!!active,available,busy,withdrawalPending,enabled:!!client?.enabled});
 function detach(){revision++;client?.clear();active=null;client=null;busy=false;available=false;withdrawalPending=false;report()}
 async function sync(token){
  if(token===active)return;
  detach();if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return;
  active=token;const rev=revision;let ready=false;
  const c=createTelemetryClient({version,uuid,clock,request:async(path,options)=>{
   if(rev!==revision)throw Error('Account changed');
   let r;try{r=await request(token,path,options)}catch(e){if(rev===revision&&path==='/api/telemetry/events'&&e?.status===403){c.clear();available=false;report()}throw e}if(rev!==revision)throw Error('Account changed');
   if(path==='/api/telemetry/consent'&&typeof r?.enabled==='boolean')ready=true;
   return r;
  }});
  client=c;busy=true;report();
  try{await c.loadConsent();if(rev!==revision)return;available=ready;if(c.enabled&&visible())c.startSession();}
  finally{if(rev===revision){busy=false;report()}}
 }
 async function setConsent(value){
  if(!client||busy||typeof value!=='boolean')return false;
  const c=client,rev=revision;busy=true;if(!value)withdrawalPending=true;report();
  try{const ok=await c.setConsent(value);if(rev!==revision)return false;available=ok;if(ok)withdrawalPending=false;if(ok&&value&&visible())c.startSession();return ok}
  finally{if(rev===revision){busy=false;report()}}
 }
 function foreground(){if(client?.enabled&&visible())client.startSession()}
 function background(){if(client?.enabled){client.endSession();void client.flush()}}
 function battle(mode,outcome,seconds){if(!visible()||!client?.enabled)return false;const m=({story:'campaign',masterstory:'campaign',training:'training',survival:'infinite',gym:'pve',liga:'pve',wild:'pve',route:'pve',legend:'pve',ranked339:'challenge',tournament:'challenge',weekly:'event'})[mode]||'other';return client.battle(m,outcome,Number.isFinite(seconds)?Math.round(seconds*1000):undefined)}
 function summon(rank){return !!(visible()&&client?.summon(String(rank||'').toLowerCase()))}
 function flush(){return client?.flush()??Promise.resolve(false)}
 return {sync,detach,setConsent,foreground,background,battle,summon,flush};
}
export function mountTelemetry({container,getToken,version='73.0.1'}){
 const root=document.createElement('div');root.hidden=true;
 const title=document.createElement('strong');title.textContent='Privacidade · estatísticas';
 const detail=document.createElement('p');detail.textContent='Opcional: enviar atividade, resultados e raridades para melhorar o jogo. Sem mensagens ou palavras-passe. Ao desativar, os eventos anteriores são eliminados.';
 const status=document.createElement('p');status.setAttribute('role','status');
 const btn=document.createElement('button');btn.type='button';
 root.append(title,detail,status,btn);container.append(root);
 let desired=false,retryWithdrawal=false,unavailable=false;
 const lifecycle=createLifecycle({version,visible:()=>!document.hidden,onState:s=>{
  root.hidden=!s.connected;desired=!s.enabled;retryWithdrawal=s.withdrawalPending;unavailable=!s.available;btn.disabled=s.busy;btn.textContent=s.withdrawalPending?'Repetir desativação':s.enabled?'Desativar e eliminar estatísticas':s.available?'Ativar estatísticas':'Verificar disponibilidade';
  status.textContent=s.busy?'A consultar…':s.withdrawalPending?'Recolha local parada. Eliminação no servidor ainda não confirmada.':s.available?(s.enabled?'Recolha autorizada':'Recolha desativada'):'Serviço de estatísticas indisponível. Não está a recolher dados.';
 },request:async(token,path,{method,body})=>{
  const r=await fetch(CLOUD+path,{method,credentials:'omit',cache:'no-store',redirect:'error',headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(6000)});
  if(!r.ok)throw Object.assign(Error('Telemetry unavailable'),{status:r.status});return r.json()
 }});
 const sync=()=>{try{void lifecycle.sync(getToken()).catch(()=>{})}catch{lifecycle.detach()}};
 btn.onclick=async()=>{try{sync();if(retryWithdrawal){await lifecycle.setConsent(false);return}if(unavailable){lifecycle.detach();sync();return}await lifecycle.setConsent(desired)}catch{}};
 const interval=setInterval(()=>{sync();if(!document.hidden){lifecycle.foreground();void lifecycle.flush()}},20000);
 const visibility=()=>{sync();if(document.hidden)lifecycle.background();else lifecycle.foreground()};
 document.addEventListener('visibilitychange',visibility);
 const pagehide=()=>{lifecycle.background();lifecycle.detach()};
 window.addEventListener('pagehide',pagehide);
 window.addEventListener('pageshow',sync);
 sync();
 return {sync,battle(...args){sync();return lifecycle.battle(...args)},summon(...args){sync();return lifecycle.summon(...args)},dispose(){clearInterval(interval);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',pagehide);window.removeEventListener('pageshow',sync);lifecycle.detach();root.remove()}};
}
