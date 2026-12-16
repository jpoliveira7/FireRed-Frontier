// Retry only initial connections, before acquiring the exclusive database lock.
// Never retry SQL statements, transactions or writes after an uncertain outcome.
const transient=new Set(['ECONNRESET','ECONNREFUSED','ETIMEDOUT','EAI_AGAIN','ENETUNREACH','EHOSTUNREACH','57P03','53300','08000','08001','08006']);
export function isTransientConnectionError(error){
 return transient.has(error?.code)||(!error?.code&&/^(timeout expired|connection terminated due to connection timeout|connection terminated unexpectedly)$/i.test(String(error?.message||'')));
}
export async function connectWithRetry(open,{delays=[350,1000],sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms)),onRetry=()=>{}}={}){
 for(let attempt=0;;attempt++){
  const client=open();
  try{await client.connect();return client}
  catch(error){
   await client.end().catch(()=>{});
   if(attempt>=delays.length||!isTransientConnectionError(error))throw error;
   onRetry(attempt+1);
   await sleep(delays[attempt]);
  }
 }
}
