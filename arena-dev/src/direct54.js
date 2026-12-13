// An existing linked account takes priority. A device identity is private to one local profile.
const slot='league-device:'+id;
let connecting;
async function deviceSession(){
 await ready;

 if(blocked)throw Error('Ativa o armazenamento do dispositivo para jogar online.');
 if(profiles.read().active!==id)throw Error('O treinador mudou. Reabre o jogo.');
 const roster={party:readParty(),owned:readOwned()};
 if(session)return {token:session.token,cloud56,...roster};
 if(cloud56)throw Error('Liga a conta na nuvem em Conta ou abre o jogo normal para a beta.');
 const trainer=local()?.trainerProfile?.name?.trim()||'Treinador';
 const result=token=>({token,trainer,...roster});
 let device=await record(undefined,slot);
 if(device?.token)return result(device.token);
 const health=await fetch(base+'/health',{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(60000)});
 const info=await health.json();
 if(!health.ok||!info.ok||!info.demo)throw Error('O acesso direto da beta está indisponível.');
 if(!device){
  const prefix=trainer.normalize('NFD').replace(/[^a-zA-Z0-9]/g,'').slice(0,7)||'Arena';
  const random=()=>crypto.randomUUID().replaceAll('-','');
  device={name:prefix+'_'+random().slice(0,12),password:random(),pending:true};
  await record(device,slot);
 }
 const identity={name:device.name,password:device.password};
 let reply;
 try{
  reply=await request(device.pending?'register':'login',identity,null);
 }catch(e){
  // A lost registration response or a reset of the temporary server.
  if(device.pending&&e.status===409)reply=await request('login',identity,null);
  else if(!device.pending&&e.status===401)reply=await request('register',identity,null);
  else throw e;
 }
 if(!/^[a-f0-9]{64}$/.test(reply.arenaToken)||reply.profile?.name!==device.name)throw Error('Sessão online inválida.');
 await record({...identity,token:reply.arenaToken},slot);
 return result(reply.arenaToken);
}
function connectLeague(){
 if(connecting)return connecting;
 const start=()=>navigator.locks?navigator.locks.request(slot,deviceSession):deviceSession();
 connecting=start().finally(()=>{connecting=null});
 return connecting;
}
async function expireLeague(token){
 if(session?.token===token){session=null;await record(null);draw();return}
 const device=await record(undefined,slot);
 if(device?.token===token){delete device.token;await record(device,slot)}
}
