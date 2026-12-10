// Move the retired Squirtle species (7) to Marill (183) without resetting progress.
export function migrateSquirtle(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return raw;
 const r={...raw};const id=x=>x===7?183:x;
 for(const k of ['owned','shiny','party'])if(Array.isArray(r[k]))r[k]=[...new Set(r[k].map(id))];
 for(const k of ['xp','condition','ivActive','ivReserve','moveLoadouts']){
  const old=r[k];if(!old||typeof old!=='object'||Array.isArray(old)||!Object.hasOwn(old,'7'))continue;
  const next={...old};if(k==='xp')next[183]=Math.max(Number(old[183])||0,Number(old[7])||0);
  else if(k==='ivReserve')next[183]=[...(Array.isArray(old[183])?old[183]:[]),...(Array.isArray(old[7])?old[7]:[])];
  else if(!Object.hasOwn(old,'183'))next[183]=old[7];
  if(k==='ivActive'&&next[183]&&typeof next[183]==='object')next[183]={...next[183],evolved:false};
  delete next[7];r[k]=next;
 }
 if(r.summoning22&&typeof r.summoning22==='object'){
  const q={...r.summoning22};if(Array.isArray(q.pending))q.pending=q.pending.map(v=>v?.id===7?{...v,id:183,rank:'R'}:v);
  if(q.fragments&&Object.hasOwn(q.fragments,'7')){q.fragments={...q.fragments,183:(Number(q.fragments[183])||0)+(Number(q.fragments[7])||0)};delete q.fragments[7];}
  r.summoning22=q;
 }
 return r;
}
