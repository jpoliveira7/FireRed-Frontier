// Only the authoritative adventure service may write these rows.
// Local saves and backup snapshots are never evidence of ownership.
export function progression(db){
 db.exec('CREATE TABLE IF NOT EXISTS verified_party55(uid INTEGER REFERENCES users(id), species INTEGER NOT NULL, level INTEGER NOT NULL CHECK(level BETWEEN 1 AND 60), PRIMARY KEY(uid,species))');
 const read=db.prepare('SELECT species,level FROM verified_party55 WHERE uid=?');
 return (uid,ids)=>{
  const rows=read.all(uid);
  if(!rows.length)return null;
  const levels=Object.fromEntries(rows.map(r=>[r.species,r.level]));
  return ids.every(id=>Number.isInteger(levels[id]))?levels:false;
 };
}
export function scaled(f,level){
 if(!level)return f;
 const hp=Math.round(f.maxHp*(1+(level-1)*.008));
 return {...f,hp,maxHp:hp,level,attackScale:1+(level-1)*.006};
}
export function compatible(a,b,t,roster){
 if(a.uid===b.uid||a.mode!==b.mode||!!a.reserve!==!!b.reserve||!!a.levels!==!!b.levels)return false;
 const steps=Math.floor((t-Math.min(a.created,b.created))/10000);
 if(Math.abs(a.rating-b.rating)>Math.min(600,150+steps*50))return false;
 const score=e=>{
  const ids=e.reserve?[e.pokemon,e.reserve]:[e.pokemon];
  return ids.reduce(([lv,str],id)=>{
   const p=roster[id],l=e.levels?.[id]||1;
   return [lv+l/ids.length,str+(p.hp+2*p.power+p.heavy)*(1+.007*(l-1))/ids.length]
  },[0,0])
 };
 const [l,s]=score(a),[r,u]=score(b);
 return Math.abs(l-r)<=Math.min(12,4+steps)&&Math.abs(s-u)<=Math.min(s,u)*(.22+.05*steps)
}
