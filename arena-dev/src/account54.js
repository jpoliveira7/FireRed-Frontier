function installAccount54({id,key,profiles,readParty,readOwned,ensureLocal,reload}){
 const cloud56=new URLSearchParams(parent.location.search).get('cloud')==='56';
 const beta='https://pokemon-arena-league-beta.onrender.com';
 const base=cloud56?'https://pokemon-arena-cloud56.onrender.com':beta,dbName=cloud56?'arena-cloud56':'arena-session54';
 const db=new Promise((ok,fail)=>{
  const q=indexedDB.open(dbName,1);
  q.onupgradeneeded=()=>q.result.createObjectStore('accounts');
  q.onsuccess=()=>ok(q.result);q.onerror=()=>fail(q.error);
 });
 async function storage(value,slot=id){
  const tx=(await db).transaction('accounts',value===undefined?'readonly':'readwrite'),st=tx.objectStore('accounts');
  const q=value===undefined?st.get(slot):value===null?st.delete(slot):st.put(value,slot);
  return new Promise((ok,fail)=>{tx.oncomplete=()=>ok(q.result);tx.onabort=()=>fail(tx.error)});
 }
 async function record(value,slot=id){
  if(value===null)return storage(null,slot);
  if(value===undefined){
   const data=await storage(undefined,slot);
   if(!data)return null;
   const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.iv,additionalData:new TextEncoder().encode(slot)},data.key,data.cipher);
   return JSON.parse(new TextDecoder().decode(raw));
  }
  const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(slot)},key,new TextEncoder().encode(JSON.stringify(value)));
  return storage({iv,key,cipher},slot);
 }
 const dialog=document.createElement('dialog');dialog.id='account54';
 dialog.innerHTML=`<header><div><small>ARENA LEGENDS / 56</small><h2>Conta de treinador</h2></div><button aria-label="Fechar" id="dismiss54">×</button></header>
 <section><p id="identity54"></p>
 <form id="credentials54"><label>Identificador da conta<input name="name" autocomplete="username" required pattern="[A-Za-z0-9_]{3,20}" placeholder="3 a 20 letras, números ou _"></label>
 <label>Palavra-passe<input name="password" type="password" minlength="10" required autocomplete="current-password" placeholder="Mínimo de 10 caracteres"></label>
 <label hidden id="reset54">Código de recuperação<input name="code" autocomplete="off"></label>
 <div><button value="login">Entrar</button><button value="register">Criar conta</button></div>
 <button type="button" id="recover54">Recuperar acesso</button></form>
 <div id="connected54" hidden><button id="sync54">Sincronizar agora</button><button id="previous54" hidden>Versão anterior</button><button id="exit54">Terminar sessão</button></div>
 <p id="status54" role="status"></p><output id="code54"></output><div id="choices54"></div></section>`;
 document.body.append(dialog);
 const el=k=>dialog.querySelector('#'+k+'54'),form=el('credentials'),fields=form.elements;
 let session,timer,busy=false,pending=false,launch,reset=false,blocked=false;
 const local=()=>JSON.parse(localStorage.getItem(key)||'null');
 const ready=record().then(v=>{session=v}).catch(()=>{blocked=true});
 function status(s){el('status').textContent=s;window.dispatchEvent(new CustomEvent('cloud54',{detail:session?.conflict?'Conflito':s.startsWith('Sincronizado')?'Ligado':s.includes('…')?'A ligar':session?'Ver conta':'Conta'}))}
 function draw(){
  el('sync').hidden=!!session?.demo;el('previous').hidden=!cloud56||!(session?.revision>1);form.hidden=!!session;el('connected').hidden=!session;
  el('identity').textContent=session?'Ligado · '+session.name:cloud56?'Nuvem · Teste separado da beta. Cria uma conta com uma palavra-passe exclusiva. Manténs a aventura local até escolheres uma gravação.':'Battle League · Beta. As contas e classificações da beta podem desaparecer. Usa uma palavra-passe exclusiva. A aventura fica neste dispositivo.';
  el('choices').replaceChildren();
 }
 async function request(path,data,auth=session,origin=base){
  const r=await fetch(origin+'/api/'+path,{method:data?'POST':'GET',credentials:'omit',cache:'no-store',redirect:'error',
   headers:{...(auth?{Authorization:'Bearer '+auth.token}:{}),...(data?{'Content-Type':'application/json'}:{})},
   body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(cloud56?60000:30000)});
  const j=await r.json();
  if(!r.ok){
   if(r.status===401&&auth===session&&session){session=null;await record(null);draw()}
   throw Object.assign(Error(j.error||'Serviço indisponível'),{status:r.status});
  }
  return j;
 }
 async function run(fn){
  if(busy)return;
  busy=true;status('A ligar…');dialog.setAttribute('aria-busy','true');
  try{await fn()}catch(e){status(e.message||'Sem ligação. Progresso local preservado.')}
  finally{busy=false;dialog.removeAttribute('aria-busy');if(pending){pending=false;schedule()}}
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
  }catch(e){if(e.status===409){session.conflict=true;await record(session);status('Conflito entre dispositivos. Abre Conta para comparar.');return}throw e}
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
   status('Primeira ligação · '+here.trainerProfile.name);
   choose('Guardar esta aventura na nuvem',()=>{backup(local());return upload(0)});return}
  if(JSON.stringify(there)===JSON.stringify(here)){
   session={...session,revision:remote.revision,last:JSON.stringify(here),conflict:false};await record(session);draw();status('Sincronizado · revisão '+remote.revision);return
  }
  if(session.revision===remote.revision&&!session.conflict&&session.last===JSON.stringify(there))return upload(remote.revision);
  session.conflict=true;await record(session);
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
 el('exit').onclick=()=>run(async()=>{try{await request('logout',{})}finally{await record(null);session=null;launch=null;draw();status('Sessão terminada neste dispositivo.')}});
 async function open(next){
  await ready;launch=next;draw();status(blocked?'Armazenamento indisponível.':'');
  if(!session)fields.name.value=local()?.trainerProfile?.name||'';
  if(!dialog.open)dialog.showModal();
  if(session)await run(async()=>{if(session.demo)await request('state');await compare()});
 }
 /* DIRECT54 */
 if(cloud56){dialog.querySelector('header small').textContent='NUVEM / TESTE 56'}
 window.Arena54={open,changed:schedule,league:async next=>{await ready;if(cloud56&&!session)return open(next);next()},credentials:connectLeague,expired:expireLeague};
 ready.then(()=>{if(session?.revision)run(compare)});
}
