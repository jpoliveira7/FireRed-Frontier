// Isolated simulation only. No ad SDK, identifiers sent externally, or game wallet writes.
export const OFFERS=Object.freeze({yen:Object.freeze({label:'Yenes',amount:100,limit:3}),energy:Object.freeze({label:'Energia de aventura',amount:1,limit:2}),ball:Object.freeze({label:'Pokébola',amount:1,limit:1})});
export const DURATION=3000;
const day=t=>new Date(t).toISOString().slice(0,10),fresh=t=>({day:day(t),choice:'unset',used:{yen:0,energy:0,ball:0}});
export function createPreview(storage,key='arena.sponsor735.preview',now=Date.now){
 let active=null,serial=0;
 function read(){
  try{const t=now(),raw=storage.getItem(key);if(!raw)return fresh(t);const s=JSON.parse(raw);
   if(!s||!/^\d{4}-\d{2}-\d{2}$/.test(s.day)||!['unset','allow','deny'].includes(s.choice)||!s.used||Object.keys(OFFERS).some(k=>!Number.isInteger(s.used[k])||s.used[k]<0||s.used[k]>OFFERS[k].limit)||s.day>day(t))return null;
   return s.day===day(t)?s:{...fresh(t),choice:s.choice};
  }catch{return null}
 }
 function write(s){try{storage.setItem(key,JSON.stringify(s));return true}catch{return false}}
 function choose(value){if(!['allow','deny'].includes(value))return false;active=null;const s=read();return !!s&&write({...s,choice:value})}
 function begin(k){const s=read();if(active||!Object.hasOwn(OFFERS,k)||!s||s.choice!=='allow'||s.used[k]>=OFFERS[k].limit)return null;active={id:++serial,k,day:s.day,started:now()};return Object.freeze({...active})}
 function cancel(){active=null}
 function finish(id){if(!active||active.id!==id)return false;const a=active,s=read();if(now()-a.started<DURATION)return false;active=null;if(!s||s.choice!=='allow'||s.day!==a.day||s.used[a.k]>=OFFERS[a.k].limit)return false;return write({...s,used:{...s.used,[a.k]:s.used[a.k]+1}})}
 return Object.freeze({read,choose,begin,cancel,finish});
}
