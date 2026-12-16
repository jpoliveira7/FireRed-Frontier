// Process-local operational metrics only. Never record URLs, identifiers or request bodies.
const buckets=[50,100,250,500,1000,2500,5000,Infinity];
export function createOpsMonitor({clock=()=>performance.now(),log=console.log,intervalMs=60000,auto=true}={}){
 let state=fresh(),started=clock();
 function fresh(){return {requests:0,errors:0,limited:0,aborted:0,healthFailures:0,inflightPeak:0,durations:Array(buckets.length).fill(0)}}
 let inflight=0;
 function observe(req,res){
  const begin=clock();let done=false;inflight++;state.inflightPeak=Math.max(state.inflightPeak,inflight);
  const health=req.method==='GET'&&String(req.url||'').split('?')[0]==='/health';
  function end(aborted){if(done)return;done=true;inflight--;state.requests++;
   if(aborted){state.aborted++;return}
   const status=res.statusCode;if(status>=500){state.errors++;if(health)state.healthFailures++}if(status===429)state.limited++;
   const elapsed=Math.max(0,clock()-begin),i=buckets.findIndex(b=>elapsed<=b);state.durations[i<0?buckets.length-1:i]++;
  }
  res.once('finish',()=>end(false));res.once('close',()=>end(!res.writableFinished));
 }
 function flush(){
  const elapsedMs=Math.max(0,Math.round(clock()-started));const current=state;state=fresh();state.inflightPeak=inflight;started=clock();
  const total=current.durations.reduce((a,b)=>a+b,0);let sum=0;let p95UpperMs=null;
  if(total){for(let i=0;i<buckets.length;i++){sum+=current.durations[i];if(sum>=Math.ceil(total*.95)){p95UpperMs=Number.isFinite(buckets[i])?buckets[i]:'>5000';break}}}
  const out={event:'arena_ops_v1',windowMs:elapsedMs,requests:current.requests,errors:current.errors,limited:current.limited,aborted:current.aborted,healthFailures:current.healthFailures,inflight,inflightPeak:current.inflightPeak,p95UpperMs};
  if(current.requests||inflight)log(JSON.stringify(out));return out;
 }
 const timer=auto?setInterval(flush,intervalMs):null;timer?.unref();
 return {observe,flush,stop:()=>{if(timer)clearInterval(timer)}};
}
