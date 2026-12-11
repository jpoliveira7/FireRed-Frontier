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
