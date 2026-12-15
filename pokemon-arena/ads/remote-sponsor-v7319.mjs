// Opt-in static placement adapter. No credentials, storage, rewards or ad tracking.
import {mountSponsor} from './direct-sponsors-v7310.mjs';
export const ENDPOINT='https://arena-commercial-preview.onrender.com/api/sponsor';
export async function mountRemoteSponsor(container,{endpoint=ENDPOINT,fetcher=globalThis.fetch,clock=Date.now,stillActive=()=>true}={}){
 if(!container||!stillActive())return false;
 container.replaceChildren();container.hidden=true;
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),3000);
 try{
  const r=await fetcher(endpoint,{method:'GET',mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal});
  if(!r.ok||!stillActive())return false;
  const data=await r.json(),now=clock();
  if(!stillActive()||data?.enabled!==true||!data.sponsor||!Number.isSafeInteger(data.expiresAt)||data.expiresAt<=now)return false;
  const s=data.sponsor,u=new URL(s.destination);
  return mountSponsor(container,{now,config:{enabled:true,rightsApproved:true,contractApproved:true,allowedHosts:[u.hostname],campaigns:[{...s,start:now,end:data.expiresAt}]}});
 }catch{return false}finally{clearTimeout(timeout)}
}
