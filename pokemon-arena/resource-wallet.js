'use strict';
const base='https://zwjlhjawzzptszuirdqg.supabase.co';
const key="sb_publishable_HbEZ6HvH1-v4IpWPQ7x2Qg_TkIJwX2F";
const $=id=>document.getElementById(id);
const labels={crystals:'Cristais',credits:'Yenes',balls:'Pokébolas',energy:'Energias'};
const reasons={purchase:'Compra',refund:'Reembolso',adjustment:'Ajuste',earned:'Ganho',spent:'Utilização'};
const fmt=new Intl.NumberFormat('pt-PT');
let token=null,uid=null,epoch=0,busy=false;
const status=t=>{$('status').textContent=t};
function signedIn(yes){$('login').hidden=yes;$('account').hidden=!yes;$('history').replaceChildren();$('balances').replaceChildren();$('password').value=''}
function clearSession(){epoch++;token=null;uid=null;signedIn(false)}
async function request(path,{method='GET',body,bearer=null}={}){
 const headers={apikey:key,Accept:'application/json'};
 if(bearer)headers.Authorization='Bearer '+bearer;
 if(body!==undefined)headers['Content-Type']='application/json';
 const response=await fetch(base+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000)});
 if(!response.ok){const e=new Error('request failed');e.status=response.status;throw e}
 return response.status===204?null:response.json().catch(()=>null);
}
function row(parent,first,second){const el=document.createElement('div'),a=document.createElement('span'),b=document.createElement('strong');el.className='item';a.textContent=first;b.textContent=second;el.append(a,b);parent.append(el)}
async function refresh(){
 if(!token||!uid)return;
 const generation=epoch,current=token,owner=uid;
 try{
  const [wallet,ledger]=await Promise.all([
   request('/rest/v1/arena_resource_wallet_v1?select=resource,balance&user_id=eq.'+encodeURIComponent(owner),{bearer:current}),
   request('/rest/v1/arena_resource_ledger_v1?select=resource,delta,balance_after,reason,created_at&user_id=eq.'+encodeURIComponent(owner)+'&order=created_at.desc&limit=50',{bearer:current})
  ]);
  if(generation!==epoch)return;
  if(!Array.isArray(wallet)||!Array.isArray(ledger))throw Error('invalid response');
  $('balances').replaceChildren();$('history').replaceChildren();
  for(const [resource,label] of Object.entries(labels)){const found=wallet.find(x=>x.resource===resource);row($('balances'),label,fmt.format(found?.balance??0))}
  for(const entry of ledger){if(!Object.hasOwn(labels,entry.resource))continue;const when=new Date(entry.created_at);row($('history'),labels[entry.resource]+' · '+(reasons[entry.reason]||'Movimento')+' · '+(Number.isFinite(+when)?when.toLocaleString('pt-PT'):'') ,(entry.delta>0?'+':'')+fmt.format(entry.delta))}
  if(!$('history').children.length)row($('history'),'Sem transações','—');
  status('Carteira online atualizada. Compras e transferências continuam desativadas.');
 }catch(e){if(generation!==epoch)return;if(e.status===401){clearSession();status('Sessão expirada. Entra novamente.')}else status('Não foi possível consultar a carteira. Tenta novamente.')}
}
async function authenticate(register){
 if(busy)return;const email=$('email').value.trim(),password=$('password').value;
 if(!$('login').reportValidity())return;
 if(register&&password.length<12){status('Escolhe uma palavra-passe com pelo menos 12 caracteres.');return}
 busy=true;$('enter').disabled=$('register').disabled=true;status('A contactar o servidor…');
 try{
  if(register){
   await request('/auth/v1/signup',{method:'POST',body:{email,password}});
   status('Pedido de registo enviado. Se receberes um email de confirmação, confirma-o antes de entrares.');
  }else{
   const data=await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}});
   if(!data?.access_token||!data?.user?.id)throw Error('invalid session');
   token=data.access_token;uid=data.user.id;epoch++;signedIn(true);await refresh();
  }
 }catch(e){status(e.status===429?'Demasiadas tentativas. Tenta mais tarde.':register?'Não foi possível concluir o pedido de registo.':'Não foi possível iniciar sessão. Verifica os dados e a confirmação de email.')}
 finally{$('password').value='';busy=false;$('enter').disabled=$('register').disabled=false}
}
$('login').addEventListener('submit',e=>{e.preventDefault();authenticate(false)});
$('register').addEventListener('click',()=>authenticate(true));
$('refresh').addEventListener('click',refresh);
$('logout').addEventListener('click',async()=>{const old=token;clearSession();status('Sessão terminada neste dispositivo.');if(old)try{await request('/auth/v1/logout?scope=local',{method:'POST',bearer:old})}catch{status('Sessão local encerrada; não foi possível revogar a sessão no servidor.')}});
window.addEventListener('pagehide',()=>{clearSession();status('Sessão encerrada ao sair da página.');});
signedIn(false);
