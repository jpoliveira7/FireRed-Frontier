import {byId} from './economy.mjs';
const number=n=>Number.isSafeInteger(n)&&n>=0&&n<=2147483647;
const fields=['rating','points','best','wins','losses','draws','streak','best_streak'];
export async function readBeta(token,transport=fetch){
 if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))throw Error('Inicia sessão na Liga antiga neste dispositivo.');
 const signal=AbortSignal.timeout(45000);
 async function get(path){
  const r=await transport('https://pokemon-arena-league-beta.onrender.com/api/'+path,{headers:{Origin:'https://pokemon-arena-legends.onrender.com',Authorization:'Bearer '+token},signal,redirect:'error',cache:'no-store'});
  if(r.status===401)throw Error('Sessão antiga expirada. Abre a Liga antiga e volta a entrar.');
  if(!r.ok)throw Error('Liga antiga indisponível. Tenta novamente.');
  return r.json()
 }
 const [state,shop,history]=await Promise.all(['state','shop','history'].map(get));
 const p=state.profile;
 if(state.match||state.queued||state.room)throw Error('Sai da sala ou do combate antigo primeiro.');
 if(!p||!Number.isSafeInteger(p.id)||p.id<1||!/^[a-zA-Z0-9_]{3,20}$/.test(p.name)||!/^\d{4}-\d{2}$/.test(p.season)||!fields.every(f=>number(p[f]))||!number(p.coins)||p.coins!==shop.coins||!number(shop.tickets)||!Array.isArray(shop.owned)||!Array.isArray(history.matches))throw Error('Dados antigos inconsistentes. Tenta novamente.');
 return {profile:p,tickets:shop.tickets,owned:shop.owned,equipped:shop.equipped,matches:history.matches.slice(0,50)};
}
export async function importBeta(db,uid,s){
 const p=s.profile,now=Date.now();
 await db.exec('BEGIN IMMEDIATE');
 try{
  const inserted=await db.prepare('INSERT INTO legacy57(uid,source_name,imported,snapshot) VALUES(?,?,?,?) ON CONFLICT DO NOTHING').run(uid,p.name.toLowerCase(),now,JSON.stringify(s));
  if(!inserted.changes)throw Error('Esta conta já participou numa importação.');
  const used=await db.prepare('SELECT 1 AS ok FROM results WHERE a=? OR b=? LIMIT 1').get(uid,uid);
  const score=await db.prepare('SELECT * FROM scores WHERE uid=? AND season=?').get(uid,p.season);
  const wallet=await db.prepare('SELECT coins FROM users WHERE id=?').get(uid);
  if(used||wallet.coins||score&&(score.points||score.wins||score.losses||score.draws)||await db.prepare('SELECT 1 AS ok FROM economy_log WHERE uid=? LIMIT 1').get(uid))throw Error('Já tens progresso competitivo na nuvem. As duas contas foram mantidas separadas.');
  await db.prepare('UPDATE users SET coins=? WHERE id=?').run(p.coins,uid);
  await db.prepare('INSERT INTO scores(uid,season,'+fields.join(',')+') VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(uid,season) DO UPDATE SET '+fields.map(f=>f+'=excluded.'+f).join(',')).run(uid,p.season,...fields.map(f=>p[f]));
  await db.prepare('INSERT INTO league_wallet(uid,tickets) VALUES(?,?) ON CONFLICT(uid) DO UPDATE SET tickets=excluded.tickets').run(uid,s.tickets);
  for(const item of s.owned){
   const def=byId(item.item);if(!def)continue;
   await db.prepare("INSERT INTO league_inventory VALUES(?,?,'legacy57',?) ON CONFLICT DO NOTHING").run(uid,def.id,now);
   if(s.equipped?.[def.kind]===def.id)await db.prepare('INSERT INTO league_equipped VALUES(?,?,?) ON CONFLICT DO NOTHING').run(uid,def.kind,def.id)
  }
  await db.prepare('INSERT INTO league_profiles(uid,avatar,title) VALUES(?,?,?) ON CONFLICT(uid) DO NOTHING').run(uid,p.avatar,p.title);
  await db.exec('COMMIT');
  return {points:p.points,coins:p.coins,matches:s.matches.length};
 }catch(e){await db.exec('ROLLBACK');throw e}
}
export async function legacyHistory(db,uid,recent){
 if(recent.length>=50)return recent;
 const row=await db.prepare('SELECT snapshot FROM legacy57 WHERE uid=?').get(uid);
 return recent.concat(row?JSON.parse(row.snapshot).matches:[]).slice(0,50);
}
