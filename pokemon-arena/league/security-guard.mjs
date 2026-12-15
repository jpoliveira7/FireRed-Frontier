// Security layer: bound unauthenticated API traffic and classify private save anomalies.
// Private snapshots remain untrusted. Signals are diagnostic, never proof of cheating.
export function createIngressGuard({windowMs=60000,maxKeys=16384,clock=Date.now}={}){
 const entries=new Map();
 let sweepAt=0;
 function allow(key,max){
  const now=clock();
  if(typeof key!=='string'||!key||key.length>160||!Number.isSafeInteger(max)||max<1)return false;
  if(now>=sweepAt){
   for(const [k,v] of entries)if(now>=v.until)entries.delete(k);
   sweepAt=now+Math.min(windowMs,5000);
  }
  let v=entries.get(key);
  if(!v||now>=v.until){
   if(!v&&entries.size>=maxKeys)return false;
   v={until:now+windowMs,count:0};entries.set(key,v);
  }
  if(v.count>=max)return false;
  v.count++;
  return true;
 }
 return {allow,size:()=>entries.size};
}
export function saveIntegritySignals(snapshot){
 const flags=[];
 if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))return ['invalid_snapshot'];
 if(Array.isArray(snapshot.owned)&&new Set(snapshot.owned).size!==snapshot.owned.length)flags.push('duplicate_owned');
 if(Array.isArray(snapshot.party)&&new Set(snapshot.party).size!==snapshot.party.length)flags.push('duplicate_party');
 for(const field of ['balls','exp373']){
  if(Object.hasOwn(snapshot,field)&&(!Number.isSafeInteger(snapshot[field])||snapshot[field]<0||snapshot[field]>999999999))flags.push('resource_out_of_bounds:'+field);
 }
 // No heuristic for earned credits, elapsed time or progression: legitimate offline play,
 // imports and version migrations may produce large changes.
 return flags;
}

// Bound concurrent request-body readers independently of the serial database queue.
// The returned release function is idempotent and must be called in a finally block.
export function createBodyGate(max=64){
 if(!Number.isSafeInteger(max)||max<1)throw Error('Invalid body limit');
 let active=0,peak=0;
 return {
  acquire(){
   if(active>=max)return null;
   active++;peak=Math.max(peak,active);
   let released=false;
   return ()=>{if(!released){released=true;active--}};
  },
  active:()=>active,peak:()=>peak
 };
}
