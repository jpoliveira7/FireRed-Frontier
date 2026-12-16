import {randomBytes} from 'node:crypto';
export function createSessions({clock=Date.now,capacity=500,idle=30*60000,absolute=8*3600000}={}){
 const entries=new Map();
 const valid=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x);
 function sweep(){const now=clock();for(const [id,s] of entries)if(now>=s.deadline||now>=s.touched+idle)entries.delete(id)}
 function create(auth,{rememberUntil=0}={}){
  sweep();if(entries.size>=capacity)return null;
  if(typeof auth.access_token!=='string'||typeof auth.refresh_token!=='string')return null;
  const now=clock(),id=randomBytes(32).toString('base64url');
  entries.set(id,{access:auth.access_token,refresh:auth.refresh_token,expires:now+Math.min(3600,Math.max(1,Number(auth.expires_in)||3600))*1000,touched:now,deadline:rememberUntil?Math.min(now+absolute,rememberUntil):now+absolute,rememberUntil,pending:null,rememberValue:null,rememberRefresh:null});return id;
 }
 function get(id){if(!valid(id))return null;sweep();return entries.get(id)||null}
 async function access(id,renew){
  const s=get(id);if(!s)return null;
  if(clock()>=s.expires-60000){
   if(!s.pending)s.pending=(async()=>{try{const a=await renew(s.refresh);if(!a||typeof a.access_token!=='string'||typeof a.refresh_token!=='string'){entries.delete(id);return false}if(entries.get(id)!==s)return false;s.access=a.access_token;s.refresh=a.refresh_token;s.expires=clock()+Math.min(3600,Math.max(1,Number(a.expires_in)||3600))*1000;return true}finally{s.pending=null}})();
   if(!await s.pending)return null;
  }
  if(get(id)!==s)return null;s.touched=clock();return s.access;
 }
 function remove(id){const s=get(id);entries.delete(id);return s}
 return {create,access,remove,get,sweep};
}
