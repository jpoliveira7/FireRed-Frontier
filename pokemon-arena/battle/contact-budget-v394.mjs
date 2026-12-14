// Keep a representative low vertex per small block. Refresh blocks in a rolling
// sweep, rechecking previous candidates on every visible frame.
export function contactBlocks394(n,count=48){
 const size=Math.max(1,Math.ceil(n/count)),out=[];
 for(let start=0;start<n;start+=size)out.push({start,end:Math.min(n,start+size),index:start});
 return out;
}
export function refreshContact394(blocks,cursor,budget,read){
 if(!blocks.length||budget<2)return {cursor:0,reads:0};
 let reads=0,visited=0;
 while(reads+1<budget&&visited<blocks.length){
  const b=blocks[cursor%blocks.length];let i=b.next??b.start,best=read(b.index),idx=b.index;reads++;
  for(;i<b.end&&reads<budget;i++){const y=read(i);reads++;if(y<best){idx=i;best=y}}
  b.index=idx;b.next=i===b.end?b.start:i;
  if(i<b.end)break;
  cursor=(cursor+1)%blocks.length;visited++;
 }
 return {cursor,reads};
}
export function initialContact394(blocks,read,samples=8){
 for(const b of blocks){let best=Infinity;const stride=Math.max(1,Math.floor((b.end-b.start)/samples));for(let i=b.start;i<b.end;i+=stride){const y=read(i);if(y<best){best=y;b.index=i}}}
}

// Filter changing sampled ground minima; flight is applied separately.
export function stableContact441(state,target,dt,mode,reset=false){
 if(!Number.isFinite(target))return Number.isFinite(state.y)?state.y:0;
 if(reset||!Number.isFinite(state.y)){state.support599=state.prev=state.older=state.y=target;return target}
 const step=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
 if(!step)return state.y;
 const idle=mode==='idle'||mode==='guard';
 if(idle){
  const prev=state.prev??target,older=state.older??prev;
  state.older=prev;state.prev=target;
  target=prev+older+target-Math.max(prev,older,target)-Math.min(prev,older,target);
  // A second low-pass rejects alternating minima that pass through the median.
  state.support599=(state.support599??state.y)+(target-(state.support599??state.y))*(1-Math.exp(-step*18));
  target=state.support599;
 }else state.support599=state.prev=state.older=undefined;
 const error=target-state.y,band=idle?.012:.002;
 if(Math.abs(error)<=band)return state.y;
 const rate=idle?.22:2.4,k=1-Math.exp(-step*(idle?5:22)),delta=(error-Math.sign(error)*band)*k;
 state.y+=Math.max(-rate*step,Math.min(rate*step,delta));
 return state.y;
}
