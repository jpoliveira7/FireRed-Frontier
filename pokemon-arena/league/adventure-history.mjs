// Called only by the authenticated server inside its serial queue.
// History contains unverified private snapshots. Never use these for commercial balances or PvP.
import {adventure} from './adventure.mjs';
export const HISTORY_LIMIT=10;
const MAX_REVISION=2147483647;
const validRevision=n=>Number.isSafeInteger(n)&&n>0&&n<=MAX_REVISION;
const reply=(status,value)=>({status,value});
const enabled=env=>env.ARENA_ADVENTURE_HISTORY_ENABLED==='1';
export const isAdventureHistoryRoute=route=>route==='/api/adventure/history'||route==='/api/adventure/restore';
export async function saveWithHistory(db,uid,body,env=process.env){
 const write=()=>adventure(db,uid,'POST',body,reply);
 if(!enabled(env))return write();
 if(!body||!Number.isSafeInteger(body.revision)||body.revision<0||body.revision>=MAX_REVISION)return reply(400,{error:'Revisão inválida'});
 await db.exec('BEGIN IMMEDIATE');
 try{
  const before=await db.prepare('SELECT revision,snapshot,updated FROM adventure WHERE uid=? FOR UPDATE').get(uid);
  const result=await write();
  if(result.status!==200){await db.exec('ROLLBACK');return result}
  // A repeated committed request is successful but must not archive the current revision.
  if(before&&result.value.revision>before.revision){
   await db.prepare('INSERT INTO adventure_history(uid,revision,snapshot,saved_at) VALUES (?,?,?,?) ON CONFLICT(uid,revision) DO NOTHING').run(uid,before.revision,before.snapshot,before.updated);
   await db.prepare('DELETE FROM adventure_history WHERE uid=? AND revision NOT IN (SELECT revision FROM adventure_history WHERE uid=? ORDER BY revision DESC LIMIT 10)').run(uid,uid);
  }
  await db.exec('COMMIT');
  return result;
 }catch(e){await db.exec('ROLLBACK');throw e}
}
export async function adventureHistoryHttp({db,uid,route,method,body,approved,demo,limit,env=process.env}){
 if(demo||!enabled(env))return reply(503,{error:'Histórico indisponível'});
 if(!approved)return reply(403,{error:'Origem inválida'});
 if(!Number.isSafeInteger(uid)||uid<1)return reply(401,{error:'Inicia sessão'});
 if(!limit('adventure-history:'+uid,15))return reply(429,{error:'Tenta mais tarde'});
 if(route==='/api/adventure/history'&&method==='GET'){
  const versions=await db.prepare('SELECT revision,saved_at FROM adventure_history WHERE uid=? ORDER BY revision DESC LIMIT 10').all(uid);
  return reply(200,{versions});
 }
 if(route!=='/api/adventure/restore'||method!=='POST')return reply(405,{error:'Método inválido'});
 if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).length!==2||!validRevision(body.revision)||!validRevision(body.targetRevision)||body.targetRevision>=body.revision)return reply(400,{error:'Revisões inválidas'});
 const row=await db.prepare('SELECT snapshot FROM adventure_history WHERE uid=? AND revision=?').get(uid,body.targetRevision);
 if(!row)return reply(404,{error:'Versão indisponível'});
 let snapshot;try{snapshot=JSON.parse(row.snapshot)}catch{return reply(409,{error:'Gravação incompatível'})}
 // The existing optimistic revision check prevents overwriting a concurrent device save.
 // Recovery creates a NEW revision and archives the current state; it never rolls back the wallet.
 return saveWithHistory(db,uid,{revision:body.revision,snapshot},env);
}
