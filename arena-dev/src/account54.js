function installAccount54({id,key,profiles,readParty,readOwned,ensureLocal,reload}){
 const cloud56=new URLSearchParams(parent.location.search).get('legacy')!=='1';
 const beta='https://pokemon-arena-league-beta.onrender.com';
 const base=cloud56?'https://pokemon-arena-cloud56.onrender.com':beta,dbName=cloud56?'arena-cloud56':'arena-session54';
 const connectStore=name=>new Promise((ok,fail)=>{
  const q=indexedDB.open(name,1);
  q.onupgradeneeded=()=>q.result.createObjectStore('accounts');
  q.onsuccess=()=>ok(q.result);q.onerror=()=>fail(q.error);
 });
 const db=connectStore(dbName);
 let legacyStore;
 async function storage(value,slot=id,old=false){
  const target=old&&cloud56?(legacyStore??=connectStore('arena-session54')):db;
  const tx=(await target).transaction('accounts',value===undefined?'readonly':'readwrite'),st=tx.objectStore('accounts');
  const q=value===undefined?st.get(slot):value===null?st.delete(slot):st.put(value,slot);
  return new Promise((ok,fail)=>{tx.oncomplete=()=>ok(q.result);tx.onabort=()=>fail(tx.error)});
 }
 async function record(value,slot=id,old=false){
  if(value===null)return storage(null,slot,old);
  if(value===undefined){
   const data=await storage(undefined,slot,old);
   if(!data)return null;
   const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.iv,additionalData:new TextEncoder().encode(slot)},data.key,data.cipher);
   return JSON.parse(new TextDecoder().decode(raw));
  }
  const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(slot)},key,new TextEncoder().encode(JSON.stringify(value)));
  return storage({iv,key,cipher},slot,old);
 }
 const dialog=document.createElement('dialog');dialog.id='account54';
 dialog.innerHTML=`<header><div><small>ARENA LEGENDS / 57</small><h2>Conta de treinador</h2></div><button aria-label="Fechar" id="dismiss54">×</button></header>
 <section><p id="identity54"></p>
 <form id="credentials54"><label>Identificador da conta<input name="name" autocomplete="username" required title="Usa 3 a 20 letras sem acentos, números ou _" pattern="[A-Za-z0-9_]{3,20}" placeholder="3 a 20 letras, números ou _"></label>
 <label>Palavra-passe<input name="password" type="password" minlength="10" required autocomplete="current-password" placeholder="Mínimo de 10 caracteres"></label>
 <label hidden id="reset54">Código de recuperação<input name="code" autocomplete="off"></label>
 <div><button value="login">Entrar</button><button value="register">Criar conta</button></div>
 <button type="button" id="recover54">Recuperar acesso</button></form>
 <div id="connected54" hidden><button id="sync54">Sincronizar agora</button><button id="previous54" hidden>Versão anterior</button><button id="legacy54" hidden>Importar Liga anterior</button><button id="access54" hidden>Código de recuperação</button><button id="exit54">Terminar sessão</button></div>
 <p id="status54" role="status"></p><output id="code54"></output><div id="choices54"></div></section>`;
 document.body.append(dialog);
 const el=k=>dialog.querySelector('#'+k+'54'),form=el('credentials'),fields=form.elements;
 let idle=Promise.resolve(),session,timer,busy=false,pending=false,launch,reset=false,blocked=false;
 const local=()=>JSON.parse(localStorage.getItem(key)||'null');
 const ready=record().then(v=>{session=v}).catch(()=>{blocked=true});
 function status(s){el('status').textContent=s;window.dispatchEvent(new CustomEvent('cloud54',{detail:session?.conflict?'Conflito':s.startsWith('Sincronizado')?'Ligado':s.includes('…')?'A ligar':session?'Ver conta':'Conta'}))}
 function draw(){
  el('access').hidden=!session?.automatic;el('legacy').hidden=!cloud56||!session?.revision||!!session.conflict||!!session.imported57;el('sync').hidden=!!session?.demo;el('previous').hidden=!cloud56||!(session?.revision>1);form.hidden=!!session;el('connected').hidden=!session;
  el('identity').textContent=session?'Ligado · '+session.name:cloud56?'Uma conta para a aventura e a Liga. Se já jogaste na versão 56 com nuvem, entra com essa conta. Para jogar sem registo, basta tocar em Online.':'Battle League · Beta. As contas e classificações da beta podem desaparecer. Usa uma palavra-passe exclusiva. A aventura fica neste dispositivo.';
  el('choices').replaceChildren();
 }
 async function request(path,data,auth=session,origin=base){
  const r=await fetch(origin+'/api/'+path,{method:data?'POST':'GET',credentials:'omit',cache:'no-store',redirect:'error',
   headers:{...(auth?{Authorization:'Bearer '+auth.token}:{}),...(data?{'Content-Type':'application/json'}:{})},
   body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(cloud56?60000:30000)});
  const j=await r.json();
  if(!r.ok){
   if(r.status===401&&auth===session&&session)await expireLeague(auth.token);
   throw Object.assign(Error(j.error||'Serviço indisponível'),{status:r.status});
  }
  return j;
 }
 async function run(fn){
  if(busy)return;
  let release;idle=new Promise(resolve=>{release=resolve});busy=true;status('A ligar…');dialog.setAttribute('aria-busy','true');
  try{await fn()}catch(e){status(e.message||'Sem ligação. Progresso local preservado.')}
  finally{busy=false;release();dialog.removeAttribute('aria-busy');if(pending){pending=false;schedule()}}
 }
 function schedule(){
  clearTimeout(timer);
  timer=setTimeout(async()=>{await ready;if(!session?.revision||session.conflict)return;
   if(busy){pending=true;return}
   await run(()=>upload(session.revision));
  },2400);
 }
 window.addEventListener('online',()=>{if(session?.revision&&!session.conflict)schedule()});
 function backup(raw){localStorage.setItem(key+'-archive54-'+crypto.randomUUID(),JSON.stringify(raw))}
 async function upload(revision){
  if(profiles.read().active!==id)throw Error('Mudaste de treinador. Reabre o jogo.');
  const snapshot=local();
  if(!snapshot?.trainerProfile)throw Error('Guarda primeiro o nome do treinador.');
  if((await record())?.token!==session.token)throw Error('Sessão alterada. Volta a entrar.');
  if(revision===session.revision&&session.last===JSON.stringify(snapshot)&&!session.conflict){status('Gravação atualizada.');return}
  try{
   const r=await request('adventure',{snapshot,revision});
   session={...session,revision:r.revision,last:JSON.stringify(snapshot),conflict:false};
   await record(session);draw();status('Sincronizado · revisão '+r.revision);
  }catch(e){if(e.status===409){session.conflict=true;await record(session);draw();status('Conflito entre dispositivos. Abre Conta para comparar.');return}throw e}
 }
 function choose(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=()=>run(fn);el('choices').append(b)}
 async function compare(){
  if(session?.demo){
   status('Beta temporária · A aventura está guardada apenas neste dispositivo.');
   return;
  }
  if((await record())?.token!==session.token)throw Error('Sessão alterada. Volta a entrar.');
  const remote=await request('adventure'),here=local(),there=remote.snapshot;
  el('choices').replaceChildren();
  if(!there){if(!here?.trainerProfile){status('Guarda o nome local antes de sincronizar.');return}
   if(!session.automatic)backup(here);
   return upload(0)}
  if(JSON.stringify(there)===JSON.stringify(here)){
   session={...session,revision:remote.revision,last:JSON.stringify(here),conflict:false};await record(session);draw();status('Sincronizado · revisão '+remote.revision);return
  }
  if(session.revision===remote.revision&&!session.conflict&&session.last===JSON.stringify(there))return upload(remote.revision);
  session.conflict=true;await record(session);draw();
  const describe=s=>s?.trainerProfile?s.trainerProfile.name+' · '+s.owned.length+' Pokémon · '+s.credits+' ¥':'Sem perfil';
  status('Dispositivo · '+describe(here)+'\nNuvem · '+describe(there)+'\n'+new Date(remote.updated).toLocaleString('pt-PT'));
  choose('Usar nuvem e arquivar progresso local',async()=>{
   await guard(here,remote.revision);
   if(here)backup(here);
   const raw=JSON.stringify(there);
   localStorage.setItem(key,raw);await record({...session,revision:remote.revision,last:raw,conflict:false});reload();
  });
  if(here?.trainerProfile)choose('Usar dispositivo e arquivar nuvem',async()=>{await guard(here,remote.revision);backup(there);return upload(remote.revision)});
 }
 async function guard(here,revision){
  const fresh=await request('adventure');
  if(fresh.revision!==revision||profiles.read().active!==id||(await record())?.token!==session?.token||JSON.stringify(here)!==JSON.stringify(local()))throw Error('A gravação mudou. Compara de novo.');
 }
 el('previous').onclick=()=>run(async()=>{
  const here=local(),latest=await request('adventure'),prior=await request('adventure/previous');
  if(!prior.snapshot||prior.revision+1!==latest.revision)throw Error('Versão anterior indisponível. Volta a sincronizar.');
  el('choices').replaceChildren();
  status('Revisão '+prior.revision+' · '+prior.snapshot.trainerProfile.name+' · '+prior.snapshot.owned.length+' Pokémon · '+prior.snapshot.credits+' ¥');
  choose('Restaurar e arquivar as gravações atuais',async()=>{
   await guard(here,latest.revision);
   if(here)backup(here);backup(latest.snapshot);
   const raw=JSON.stringify(prior.snapshot);
   const r=await request('adventure',{snapshot:prior.snapshot,revision:latest.revision});
   if(JSON.stringify(local())!==JSON.stringify(here)||profiles.read().active!==id||(await record())?.token!==session.token)throw Error('Nuvem restaurada. A gravação local mudou e foi mantida.');
   localStorage.setItem(key,raw);await record({...session,revision:r.revision,last:raw,conflict:false});reload();
  });
  choose('Cancelar',compare);
 });
 dialog.oncancel=e=>{if(busy)e.preventDefault()};el('dismiss').onclick=()=>{if(!busy)dialog.close()};
 dialog.onclose=()=>{fields.password.value=fields.code.value='';el('code').textContent='';if(session&&launch&&!busy){const fn=launch;launch=null;fn()}};
 el('recover').onclick=()=>{
  reset=!reset;el('reset').hidden=!reset;fields.code.required=reset;
  form.querySelector('[value=register]').hidden=reset;
  form.querySelector('[value=login]').textContent=reset?'Alterar palavra-passe':'Entrar';
  el('recover').textContent=reset?'Cancelar recuperação':'Recuperar acesso';
  fields.password.autocomplete=reset?'new-password':'current-password';
 };
 form.onsubmit=e=>{e.preventDefault();run(async()=>{
  const action=reset?'reset-password':(e.submitter?.value||'login');
  const name=fields.name.value.trim(),password=fields.password.value,code=fields.code.value;
  fields.password.value=fields.code.value='';
  if(blocked)throw Error('Ativa o armazenamento do dispositivo antes de continuar.');
  const health=await fetch(base+'/health',{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(cloud56?60000:30000)});
  const info=await health.json();
  if(!health.ok||!info.ok||(cloud56?(!info.cloud||info.demo):(!info.demo&&!info.cloud)))throw Error('A League está indisponível. Podes jogar localmente.');
  const r=await request(action,{name,password,...(reset?{code}:{})},null);
  if(r.recoveryCode)el('code').textContent='Guarda este código de recuperação em segurança. '+r.recoveryCode;
  if(reset){el('recover').click();status('Palavra-passe alterada. Volta a entrar.');return}
  if(!/^[a-f0-9]{64}$/.test(r.arenaToken)||!r.profile?.name)throw Error('Sessão inválida.');
  const nextSession={name:r.profile.name,token:r.arenaToken,demo:!!info.demo};await record(nextSession);session=nextSession;
  ensureLocal(session.name);draw();await compare();
  if(launch&&!r.recoveryCode&&!el('choices').children.length){const next=launch;launch=null;dialog.close();next()}
 })};
 el('sync').onclick=()=>run(compare);
 el('access').onclick=()=>run(async()=>{
  const d=await record(undefined,deviceKey);
  if(!session?.automatic||d?.name!==session.name)throw Error('Conta alterada.');
  if(!d.recovery){
   d.recovery=(await request('recovery-code',{password:d.password},{token:session.token})).recoveryCode;
   await record(d,deviceKey);
  }
  status('Guarda o identificador e o código em privado para recuperar a conta noutro dispositivo.');
  el('code').textContent=d.name+' · '+d.recovery;
 });
 el('exit').onclick=()=>run(async()=>{
  if(session?.automatic&&!el('code').textContent){
   status('Guarda primeiro o código de recuperação para manteres o acesso.');return
  }
  el('code').textContent='';
  if(cloud56)await record({signedOut:true},deviceKey);
  try{await request('logout',{})}finally{await record(null);session=null;launch=null;draw();status('Sessão terminada neste dispositivo.')}});
 async function open(next){
  await ready;launch=next;draw();status(blocked?'Armazenamento indisponível.':'');
  if(!session){const nick=local()?.trainerProfile?.name||'';fields.name.value=/^[A-Za-z0-9_]{3,20}$/.test(nick)?nick:'';}
  if(!dialog.open)dialog.showModal();
  if(session)await run(async()=>{if(session.demo)await request('state');await compare()});
 }
 /* DIRECT54 */
 el('legacy').onclick=()=>run(async()=>{
  if(!session?.revision||session.conflict)return;
  const account=session.name,legacy=await record(undefined,id,true),guest=await record(undefined,slot,true);
  el('choices').replaceChildren();
  status('Escolhe a sessão antiga a confirmar no servidor. A importação é única e não apaga a conta de origem.');
  async function preview(user,automatic){
   if(profiles.read().active!==id||(await record())?.token!==session.token)throw Error('O perfil mudou. Abre a conta de novo.');
   let token=user.token;
   if(automatic&&user.password){
    try{await request('state',undefined,{token},beta)}
    catch(e){if(e.status!==401)throw e;token=(await request('login',{name:user.name,password:user.password},null,beta)).arenaToken}
   }
   const data=await request('legacy57',{legacyToken:token});
   if(data.name!==user.name)throw Error('A conta antiga mudou. Volta a entrar.');
   status('De '+data.name+' para '+account+' · '+data.points+' pts · '+data.coins+' moedas · '+data.matches+' partidas. Só podes importar uma vez.');
   el('choices').replaceChildren();
   choose('Confirmar importação',async()=>{
    if(profiles.read().active!==id||(await record())?.token!==session.token)throw Error('O perfil mudou.');
    const r=await request('legacy57',{legacyToken:token,confirm:data.name});
    await finishTransfer(true);status('Liga importada · '+r.points+' pts · '+r.coins+' moedas');
   });
   choose('Cancelar',compare);
  }
  if(legacy?.token)choose('Ver conta · '+legacy.name,()=>preview(legacy,false));
  if(guest?.token||guest?.password)choose('Ver treinador deste dispositivo',()=>preview(guest,true));
  if(!legacy?.token&&!guest?.token&&!guest?.password)status('Não encontrámos uma sessão antiga. Entra na Liga anterior e volta a este menu.');
  if(session.transfer)choose('Manter as Ligas separadas',async()=>{
   el('choices').replaceChildren();status('Depois de competires, não poderás importar resultados anteriores para esta conta.');
   choose('Continuar sem importar',async()=>{await finishTransfer(false);status('Liga anterior preservada em separado.')});
   choose('Cancelar',compare);
  });
  choose('Abrir Liga anterior',()=>{parent.location.assign('/?legacy=1')});
  choose('Cancelar',compare);
 });

 window.Arena54={open,changed:schedule,league:async next=>{await ready;next()},credentials:connectLeague,expired:expireLeague};
 ready.then(()=>{if(session?.revision)run(async()=>{try{await compare()}catch(e){if(e.status!==401||!cloud56||!(await record(undefined,deviceKey))?.password)throw e;await cloudIdentity();await compare()}})});
}
