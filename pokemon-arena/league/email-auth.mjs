import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
export function normalizeEmail(v){
 if(typeof v!=='string')return null;
 const e=v.trim().toLowerCase();
 return e.length<=254&&/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(e)&&e.split('@')[0].length<=64&&!e.split('@')[0].startsWith('.')&&!e.split('@')[0].endsWith('.')&&!e.includes('..')?e:null;
}
export const digestCode=code=>createHash('sha256').update(code).digest('hex');
export const validCode=code=>typeof code==='string'&&/^[a-f0-9]{64}$/.test(code);
export const createCode=()=>randomBytes(32).toString('hex');
export const challengeExpiry=t=>t+15*60*1000;
export function emailConfigured(env=process.env){return !!(env.ARENA_EMAIL_ENABLED==='1'&&env.RESEND_API_KEY&&env.ARENA_EMAIL_FROM)}
export async function sendChallenge(email,code,purpose,env=process.env,fetcher=fetch){
 if(!emailConfigured(env))throw Error('Email unavailable');
 if(normalizeEmail(email)!==email||!validCode(code)||!['register','link','reset'].includes(purpose))throw Error('Invalid challenge');
 const subject=purpose==='reset'?'Recuperar acesso — Arena Legends':'Confirmar email — Arena Legends';
 const response=await fetcher('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:env.ARENA_EMAIL_FROM,to:[email],subject,text:'Código de confirmação: '+code+'\nVálido durante 15 minutos. Introduz o código apenas no jogo. Se não fizeste este pedido, ignora esta mensagem.'}),signal:AbortSignal.timeout(7000)});
 if(!response.ok)throw Error('Email delivery failed');
}
const generic={ok:true,message:'Se o pedido for elegível, receberás um email com instruções.'};
export function createEmailHandler({db,serial,auth,limit,clientIp,body,send,derive,validPassword,token,issueRecovery,state,integrated,cookie,dummySalt,deliver=sendChallenge}){
 const getEmail=e=>db.prepare('SELECT uid FROM account_emails WHERE email=?').get(e);
 const paths=new Set(['/api/email/request','/api/email/confirm','/api/email/login','/api/email/status']);
 const passwordMatches=async(u,p)=>{
  const computed=await derive(p,u?.salt||dummySalt);
  return !!u&&timingSafeEqual(computed,Buffer.from(u.hash,'hex'));
 };
 async function loginSession(req,res,uid,recoveryCode){
  const t=token(),n=Date.now();
  await db.prepare('DELETE FROM sessions WHERE expires<?').run(n);
  await db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(digestCode(t),uid,n+604800000);
  if(!integrated(req))cookie(res,t);
  return send(res,200,{...(await state(uid)),...(integrated(req)?{arenaToken:t}:{}),...(recoveryCode?{recoveryCode}:{})});
 }
 async function handle(req,res,route){
  if(req.method!=='POST'||!integrated(req))return send(res,403,{error:'Origem inválida'});
  if(!emailConfigured())return send(res,503,{error:'Autenticação por email indisponível'});
  const ip=clientIp(req);
  if(!limit('email-ip:'+ip,12))return send(res,429,{error:'Tenta mais tarde'});
  if(route==='/api/email/status')return serial(async()=>{
   const uid=await auth(req);
   if(!uid)return send(res,401,{error:'Inicia sessão'});
   return send(res,200,{linked:!!await db.prepare('SELECT uid FROM account_emails WHERE uid=?').get(uid)});
  });
  const b=await body(req),email=normalizeEmail(b.email);
  if(!email)return send(res,400,{error:'Email inválido'});
  if(!limit('email-address:'+digestCode(email),8))return send(res,429,{error:'Tenta mais tarde'});
  if(route==='/api/email/request'){
   const purpose=b.purpose;
   if(!['register','link','reset'].includes(purpose))return send(res,400,{error:'Pedido inválido'});
   if(!limit('email-send:'+ip,4)||!limit('email-send-address:'+digestCode(email),2)||!limit('email-send-global',30))return send(res,429,{error:'Tenta mais tarde'});
   const code=createCode(),digest=digestCode(code);
   const eligible=await serial(async()=>{
    const existing=await getEmail(email);let uid=null;
    if(purpose==='register'&&existing)return false;
    if(purpose==='reset'){if(!existing)return false;uid=existing.uid}
    if(purpose==='link'){
     uid=await auth(req);
     if(!uid||existing||!validPassword(b.password))return false;
     const u=await db.prepare('SELECT salt,hash FROM users WHERE id=?').get(uid);
     if(!await passwordMatches(u,b.password))return false;
     if(await db.prepare('SELECT uid FROM account_emails WHERE uid=?').get(uid))return false;
    }
    await db.prepare('DELETE FROM email_challenges WHERE expires<?').run(Date.now());
    await db.prepare('INSERT INTO email_challenges(digest,email,purpose,uid,expires) VALUES (?,?,?,?,?)').run(digest,email,purpose,uid,challengeExpiry(Date.now()));
    return true;
   });
   if(eligible)try{await deliver(email,code,purpose)}catch{
    await serial(()=>db.prepare('DELETE FROM email_challenges WHERE digest=?').run(digest));
    console.error('Arena email delivery failed');
    return send(res,200,generic);
   }
   return send(res,200,generic);
  }
  if(route==='/api/email/login'){
   if(!validPassword(b.password))return send(res,401,{error:'Credenciais inválidas'});
   return serial(async()=>{
    const u=await db.prepare('SELECT u.id,u.salt,u.hash FROM users u JOIN account_emails e ON e.uid=u.id WHERE e.email=?').get(email);
    if(!await passwordMatches(u,b.password))return send(res,401,{error:'Credenciais inválidas'});
    return loginSession(req,res,u.id);
   });
  }
  if(!validCode(b.code)||!['register','link','reset'].includes(b.purpose))return send(res,400,{error:'Código ou pedido inválido'});
  if(!validPassword(b.password))return send(res,400,{error:'Palavra-passe: 10–128 caracteres'});
  const name=typeof b.name==='string'?b.name.trim():'';
  if(b.purpose==='register'&&!/^[a-zA-Z0-9_]{3,20}$/.test(name))return send(res,400,{error:'Identificador: 3–20 letras, números ou _'});
  return serial(async()=>{
   const digest=digestCode(b.code);
   await db.exec('BEGIN IMMEDIATE');
   let uid,recoveryCode;
   try{
    const c=await db.prepare('SELECT uid FROM email_challenges WHERE digest=? AND email=? AND purpose=? AND expires>?').get(digest,email,b.purpose,Date.now());
    if(!c){await db.exec('ROLLBACK');return send(res,401,{error:'Código inválido ou expirado'})}
    const existing=await getEmail(email);
    if(b.purpose==='register'){
     if(existing||await db.prepare('SELECT id FROM users WHERE name=?').get(name)){await db.exec('ROLLBACK');return send(res,409,{error:'Conta indisponível'})}
     const salt=token(),hash=(await derive(b.password,salt)).toString('hex');
     uid=Number((await db.prepare('INSERT INTO users(name,salt,hash) VALUES (?,?,?)').run(name,salt,hash)).lastInsertRowid);
     recoveryCode=await issueRecovery(uid);
     await db.prepare('INSERT INTO account_emails(uid,email,verified_at) VALUES (?,?,?)').run(uid,email,Date.now());
    }else if(b.purpose==='link'){
     uid=await auth(req);
     if(!uid||uid!==c.uid||existing||await db.prepare('SELECT uid FROM account_emails WHERE uid=?').get(uid)){await db.exec('ROLLBACK');return send(res,409,{error:'Não foi possível associar a conta'})}
     await db.prepare('INSERT INTO account_emails(uid,email,verified_at) VALUES (?,?,?)').run(uid,email,Date.now());
     const salt=token(),hash=(await derive(b.password,salt)).toString('hex');
     await db.prepare('UPDATE users SET salt=?,hash=? WHERE id=?').run(salt,hash,uid);
     await db.prepare('DELETE FROM sessions WHERE uid=?').run(uid);
     recoveryCode=await issueRecovery(uid);
    }else{
     uid=c.uid;
     if(!existing||existing.uid!==uid){await db.exec('ROLLBACK');return send(res,401,{error:'Código inválido ou expirado'})}
     const salt=token(),hash=(await derive(b.password,salt)).toString('hex');
     await db.prepare('UPDATE users SET salt=?,hash=? WHERE id=?').run(salt,hash,uid);
     await db.prepare('DELETE FROM sessions WHERE uid=?').run(uid);
     recoveryCode=await issueRecovery(uid);
    }
    // Consuming a verification or changing credentials invalidates all outstanding challenges for this address and account.
    await db.prepare('DELETE FROM email_challenges WHERE email=? OR uid=?').run(email,uid);
    await db.exec('COMMIT');
   }catch(e){await db.exec('ROLLBACK');throw e}
   if(b.purpose==='reset')return send(res,200,{ok:true,recoveryCode});
   return loginSession(req,res,uid,recoveryCode);
  });
 }
 return {paths,handle};
}
