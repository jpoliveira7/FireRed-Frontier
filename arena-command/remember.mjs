import {createCipheriv,createDecipheriv,randomBytes} from 'node:crypto';
export const REMEMBER_SECONDS=7*24*60*60;
export function createRememberCodec(secret,clock=Date.now){
 if(!/^[a-f0-9]{64}$/i.test(secret||''))return null;
 const key=Buffer.from(secret,'hex'),aad=Buffer.from('arena-command-remember-v1');
 function seal(refresh,deadline){
  if(typeof refresh!=='string'||refresh.length<1||refresh.length>1800||!Number.isSafeInteger(deadline)||deadline<=clock()||deadline>clock()+REMEMBER_SECONDS*1000)return null;
  const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);cipher.setAAD(aad);
  const bytes=Buffer.concat([cipher.update(JSON.stringify({refresh,deadline}),'utf8'),cipher.final()]);
  return Buffer.concat([iv,cipher.getAuthTag(),bytes]).toString('base64url');
 }
 function open(value){
  if(typeof value!=='string'||value.length>3000||!/^[A-Za-z0-9_-]+$/.test(value))return null;
  try{const b=Buffer.from(value,'base64url');if(b.length<29)return null;const d=createDecipheriv('aes-256-gcm',key,b.subarray(0,12));d.setAAD(aad);d.setAuthTag(b.subarray(12,28));const p=JSON.parse(Buffer.concat([d.update(b.subarray(28)),d.final()]).toString('utf8'));return typeof p.refresh==='string'&&p.refresh.length>0&&p.refresh.length<=1800&&Number.isSafeInteger(p.deadline)&&p.deadline>clock()&&p.deadline<=clock()+REMEMBER_SECONDS*1000?p:null}catch{return null}
 }
 return {seal,open};
}
export function createRestorer({codec,sessions,renew,clock=Date.now}){
 const recent=new Map(),revoked=new Map();
 function prune(){const now=clock();for(const [k,v] of recent)if(v.until<=now&&!v.pending)recent.delete(k);for(const [k,until] of revoked)if(until<=now)revoked.delete(k)}
 async function restore(value){
  if(!codec)return null;const p=codec.open(value);if(!p)return null;
  prune();if(revoked.has(value))return null;
  const old=recent.get(value);
  if(old){const id=await old.job;return !revoked.has(value)&&sessions.get(id)?id:null;}
  if(recent.size>=100||revoked.size>=500)return null;
  const entry={until:clock()+60000,job:null,pending:true};
  entry.job=(async()=>{try{const auth=await renew(p.refresh);if(!auth||revoked.has(value))return null;const id=sessions.create(auth,{rememberUntil:p.deadline});return id||null}catch(e){recent.delete(value);throw e}finally{entry.pending=false}})();
  recent.set(value,entry);const id=await entry.job;return !revoked.has(value)&&sessions.get(id)?id:null;
 }
 function forget(value){
  prune();if(typeof value!=='string'||!codec)return;
  const p=codec.open(value);if(!p)return;
  revoked.set(value,p.deadline);
  const old=recent.get(value);if(old){recent.delete(value);old.job.then(id=>{if(id)sessions.remove(id)}).catch(()=>{})}
 }
 return {restore,forget};
}
