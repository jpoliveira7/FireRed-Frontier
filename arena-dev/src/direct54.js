// An existing linked account takes priority. A device identity is private to one local profile.
const slot='league-device:'+id;
let connecting;
async function betaSession(){
 await ready;

 if(blocked)throw Error('Ativa o armazenamento do dispositivo para jogar online.');
 if(profiles.read().active!==id)throw Error('O treinador mudou. Reabre o jogo.');
 const roster={party:readParty(),owned:readOwned()};
 if(session)return {token:session.token,cloud56,...roster};
 const linked=cloud56?await record(undefined,id,true):null;
 if(linked?.token)return {token:linked.token,...roster};
 const trainer=local()?.trainerProfile?.name?.trim()||'Treinador';
 const result=token=>({token,trainer,...roster});
 let device=await record(undefined,slot,true);
 if(device?.token)return result(device.token);
 const health=await fetch(beta+'/health',{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(60000)});
 const info=await health.json();
 if(!health.ok||!info.ok||!info.demo)throw Error('O acesso direto da beta está indisponível.');
 if(!device){
  const prefix=trainer.normalize('NFD').replace(/[^a-zA-Z0-9]/g,'').slice(0,7)||'Arena';
  const random=()=>crypto.randomUUID().replaceAll('-','');
  device={name:prefix+'_'+random().slice(0,12),password:random(),pending:true};
  await record(device,slot,true);
 }
 const identity={name:device.name,password:device.password};
 let reply;
 try{
  reply=await request(device.pending?'register':'login',identity,null,beta);
 }catch(e){
  // A lost registration response or a reset of the temporary server.
  if(device.pending&&e.status===409)reply=await request('login',identity,null,beta);
  else if(!device.pending&&e.status===401)reply=await request('register',identity,null,beta);
  else throw e;
 }
 if(!/^[a-f0-9]{64}$/.test(reply.arenaToken)||reply.profile?.name!==device.name)throw Error('Sessão online inválida.');
 await record({...identity,token:reply.arenaToken},slot,true);
 return result(reply.arenaToken);
}
const deviceKey='cloud-device:'+id;
function checkProfile(){
 if(blocked||profiles.read().active!==id)throw Error('Confirma o treinador e o armazenamento deste dispositivo.');
}
async function cloudIdentity(){
 checkProfile();
 const saved=await record();
 if(saved?.token){session=saved;return}
 let device=await record(undefined,deviceKey);
 if(device?.signedOut)throw Error('Sessão terminada. Volta a entrar em Conta.');
 if(!device){
  const nick=local()?.trainerProfile?.name?.trim();
  if(!nick)throw Error('Escolhe o teu nome de treinador primeiro.');
  const prefix=nick.normalize('NFD').replace(/[^a-zA-Z0-9]/g,'').slice(0,7)||'Arena';
  const random=()=>crypto.randomUUID().replaceAll('-','');
  device={name:prefix+'_'+random().slice(0,12),password:random(),pending:true};
  await record(device,deviceKey);
 }
 const identity={name:device.name,password:device.password};
 let reply;
 try{reply=await request(device.pending?'register':'login',identity,null)}
 catch(e){
  if(device.pending&&e.status===409)reply=await request('login',identity,null);
  else if(e.status===401)throw Error('Recupera a tua sessão em Conta. A aventura foi mantida.');
  else throw e;
 }
 if(!/^[a-f0-9]{64}$/.test(reply.arenaToken)||reply.profile?.name!==identity.name)throw Error('Sessão inválida.');
 checkProfile();
 if((await record(undefined,deviceKey))?.name!==device.name||await record())throw Error('A conta mudou. Volta a abrir o Online.');
 const next={...device.resume,name:identity.name,token:reply.arenaToken,automatic:true,transfer:device.transfer??true};
 await record({...identity,transfer:next.transfer,recovery:reply.recoveryCode||device.recovery},deviceKey);
 await record(next);session=next;draw();
}
async function finishTransfer(imported){
 const device=await record(undefined,deviceKey);
 if(!session||(await record())?.token!==session.token)throw Error('A conta mudou.');
 if(device?.name===session.name)await record({...device,transfer:false},deviceKey);
 session.transfer=false;session.imported57=imported;await record(session);draw();
}
async function transferLeague(){
 const old=await record(undefined,id,true),guest=await record(undefined,slot,true);
 const sources=[old,guest].filter(x=>x?.token||x?.password);
 if(!sources.length)return finishTransfer(false);
 if(sources.length>1&&old.name!==guest.name)throw Error('Há duas Ligas antigas. Escolhe uma em Conta → Importar Liga anterior.');
 const user=sources.at(-1);
 let token=user.token;
 const send=async()=>{
  checkProfile();
  if((await record())?.token!==session.token)throw Error('A conta mudou.');
  return request('legacy57',{legacyToken:token,confirm:user.name});
 };
 try{await send()}
 catch(e){
  if(!e.message.startsWith('Sessão antiga')||!user.password)throw e;
  let r;
  try{r=await request('login',{name:user.name,password:user.password},null,beta)}
  catch(error){
   if(error.status===401)throw Error('A beta não reconheceu a sessão. Abre Conta → Importar Liga anterior para resolver.');
   throw error;
  }
  token=r.arenaToken;await record({...user,token},slot,true);await send();
 }
 await finishTransfer(true);
}
async function deviceSession(){
 await ready;
 if(!cloud56)return betaSession();
 if(busy)await idle;
 checkProfile();
 let release;
 busy=true;idle=new Promise(resolve=>{release=resolve});
 try{
  await cloudIdentity();
  if(!session.revision&&!session.conflict)await compare();
  else if(session.revision&&!session.conflict&&session.last!==JSON.stringify(local()))schedule();
  if(session.conflict)throw Error('Há duas gravações. Escolhe a que queres usar em Conta.');
  if(!session.revision)throw Error('Confirma a gravação em Conta.');
  if(session.automatic&&session.transfer)await transferLeague();
  checkProfile();
  if((await record())?.token!==session.token)throw Error('A sessão mudou.');
  return {token:session.token,cloud56:true,trainer:session.automatic?local().trainerProfile.name:'',party:readParty(),owned:readOwned()};
 }finally{busy=false;release();if(pending){pending=false;schedule()}}
}
function connectLeague(){
 if(connecting)return connecting;
 const start=()=>navigator.locks?navigator.locks.request(slot,deviceSession):deviceSession();
 connecting=start().finally(()=>{connecting=null});
 return connecting;
}
async function expireLeague(token){
 if(session?.token===token){
  if((await record())?.token===token){
   if(cloud56&&session.automatic){
    const d=await record(undefined,deviceKey);
    if(d?.name===session.name){
     const {revision,last,conflict,imported57}=session;
     await record({...d,resume:{revision,last,conflict,imported57}},deviceKey);
    }
   }else if(cloud56)await record({signedOut:true},deviceKey);
   await record(null);
  }
  session=null;draw();return
 }
 if(cloud56)return;
 const device=await record(undefined,slot,true);
 if(device?.token===token){delete device.token;await record(device,slot,true)}
}
