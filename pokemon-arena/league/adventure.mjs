// Adventure saves are unverified private snapshots. Never read them in PvP or economy code.
export const schema = `CREATE TABLE IF NOT EXISTS adventure (
 uid INTEGER PRIMARY KEY REFERENCES users(id), revision INTEGER NOT NULL CHECK(revision>0),
 snapshot TEXT NOT NULL, previous TEXT, updated BIGINT NOT NULL)`;

function safe(value, depth=0) {
 if(depth>32)return false;
 if(typeof value==='string')return !/[<>\u0000]/.test(value);
 if(typeof value==='number')return Number.isFinite(value);
 if(!value||typeof value!=='object')return true;
 return Object.entries(value).every(([k,v])=>!['__proto__','constructor','prototype'].includes(k)&&!/[<>]/.test(k)&&safe(v,depth+1));
}
function valid(s){
 const ids=a=>Array.isArray(a)&&a.length<=4096&&a.every(i=>Number.isSafeInteger(i)&&i>0&&i<100000);
 const amount=n=>Number.isSafeInteger(n)&&n>=0;
 return s&&ids(s.owned)&&ids(s.party)&&s.party.length<=6&&s.party.every(i=>s.owned.includes(i))
 &&amount(s.credits)&&s.xp&&typeof s.xp==='object'&&!Array.isArray(s.xp)&&Object.values(s.xp).every(amount)
 &&typeof s.trainerProfile?.name==='string'&&s.trainerProfile.name.trim().length>=2&&s.trainerProfile.name.length<=24&&safe(s);
}
export async function adventure(db,uid,method,body,send){
 if(method==='PREVIOUS'){
  const row=await db.prepare('SELECT revision,previous FROM adventure WHERE uid=?').get(uid);
  return send(200,row?.previous?{revision:row.revision-1,snapshot:JSON.parse(row.previous)}:{revision:0,snapshot:null});
 }
 if(method==='GET'){
  const row=await db.prepare('SELECT revision,snapshot,updated FROM adventure WHERE uid=?').get(uid);
  return send(200,row?{...row,snapshot:JSON.parse(row.snapshot)}:{revision:0,snapshot:null});
 }
 if(method!=='POST')return send(405,{error:'Método inválido'});
 if(!body||typeof body!=='object'||Array.isArray(body))return send(400,{error:'Gravação incompleta'});
 const {revision,snapshot}=body;
 if(Object.keys(body).length!==2||!Number.isSafeInteger(revision)||revision<0||revision>=2147483647||!valid(snapshot))return send(400,{error:'Gravação incompatível. Os dados locais foram mantidos.'});
 const raw=JSON.stringify(snapshot),updated=Date.now();
 if(Buffer.byteLength(raw)>256*1024)return send(413,{error:'Gravação demasiado grande'});
 const write=revision===0
 ?await db.prepare('INSERT INTO adventure(uid,revision,snapshot,updated) VALUES (?,1,?,?) ON CONFLICT(uid) DO NOTHING').run(uid,raw,updated)
 :await db.prepare('UPDATE adventure SET previous=snapshot,snapshot=?,updated=?,revision=revision+1 WHERE uid=? AND revision=?').run(raw,updated,uid,revision);
 if(!write.changes){
  // A response can be lost after a successful commit. A retry of the exact last
  // snapshot acknowledges the committed revision without touching the database.
  const current=await db.prepare('SELECT revision,snapshot,updated FROM adventure WHERE uid=?').get(uid);
  if(current?.revision===revision+1&&current.snapshot===raw)return send(200,{revision:current.revision,updated:current.updated});
  return send(409,{error:'A gravação mudou noutro dispositivo. Compara as versões antes de continuar.'});
 }
 return send(200,{revision:revision+1,updated});
}
