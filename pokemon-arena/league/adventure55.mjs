import {verify,randomUUID} from 'node:crypto';
import {roster} from './core.mjs';
// Generated from tier() and minLevel() in the 55.0.0 adventure.
const initial={"4": 1, "6": 18, "25": 1, "52": 1, "57": 8, "58": 1, "59": 18, "68": 18, "80": 8, "82": 8, "88": 1, "93": 8, "94": 18, "100": 1, "123": 18, "128": 18, "132": 8, "133": 1, "147": 1, "149": 25, "150": 40, "151": 40, "156": 8, "157": 18, "183": 1, "194": 1, "195": 8, "196": 18, "197": 18, "200": 8, "203": 8, "214": 18, "215": 8, "242": 18, "246": 1, "248": 8, "296": 1, "331": 1, "333": 1, "335": 8, "382": 25, "383": 25, "384": 25, "417": 1, "418": 1, "447": 8, "448": 8, "454": 8, "478": 18, "479": 18, "637": 18, "658": 18, "701": 8, "706": 18, "744": 1, "745": 8, "778": 8, "887": 18, "936": 18, "937": 18, "959": 18, "999": 1, "1000": 18, "1006": 18, "10152": 18};
export function levelFor(id,xp){
 if(!Object.hasOwn(roster,id)||!Object.hasOwn(initial,id)||!Number.isSafeInteger(xp)||xp<0)throw Error('Invalid specimen');
 let lv=initial[id];
 while(lv<60){
  const n=lv-1,cost=100+3*n+Math.floor(n*n/20);
  if(xp<cost)break;
  xp-=cost;lv++;
 }
 return lv;
}
// Only a trusted adventure authority can sign a complete active collection.
// No signing key, local backup or unsigned XP is accepted by the League.
export function adventure(db,key){
 if(key&&key.asymmetricKeyType!=='ed25519')throw Error('Expected Ed25519 public key');
 db.exec('CREATE TABLE IF NOT EXISTS adventure_revision55(uid INTEGER PRIMARY KEY REFERENCES users(id),revision INTEGER NOT NULL,updated INTEGER NOT NULL)');
 const version=db.prepare('SELECT revision FROM adventure_revision55 WHERE uid=?');
 db.exec('CREATE TABLE IF NOT EXISTS adventure_binding55(uid INTEGER PRIMARY KEY REFERENCES users(id),subject TEXT UNIQUE NOT NULL)');
 const find=db.prepare('SELECT subject FROM adventure_binding55 WHERE uid=?');
 function binding(uid){
  const existing=find.get(uid);
  if(existing)return existing.subject;
  const subject=randomUUID();
  db.prepare('INSERT INTO adventure_binding55 VALUES(?,?)').run(uid,subject);
  return subject;
 }
 const save=db.prepare('INSERT INTO adventure_revision55 VALUES (?,?,?) ON CONFLICT(uid) DO UPDATE SET revision=excluded.revision,updated=excluded.updated');
 const add=db.prepare('INSERT INTO verified_party55(uid,species,level) VALUES (?,?,?)');
 const current=uid=>version.get(uid)?.revision||0;
 function accept(uid,receipt){
  const {payload,signature}=receipt||{};
  if(!key||typeof payload!=='string'||payload.length>8192||typeof signature!=='string'||!verify(null,Buffer.from(payload),key,Buffer.from(signature,'base64url')))throw Error('Invalid receipt');
  const {aud,subject,revision,collection}=JSON.parse(payload);
  const user=find.get(uid);
  if(!user||aud!=='arena-league-55'||subject!==user.subject||!Number.isSafeInteger(revision)||revision<1||!Array.isArray(collection)||!collection.length||collection.length>Object.keys(initial).length)throw Error('Invalid snapshot');
  const levels=new Map();
  for(const {id,xp} of collection){
   if(!Number.isSafeInteger(id)||levels.has(id))throw Error('Invalid specimen');
   levels.set(id,levelFor(id,xp));
  }
  db.exec('BEGIN IMMEDIATE');
  try{
   if(revision<=current(uid))throw Error('Outdated snapshot');
   db.prepare('DELETE FROM verified_party55 WHERE uid=?').run(uid);
   for(const [id,lv] of levels)add.run(uid,id,lv);
   save.run(uid,revision,Date.now());
   db.exec('COMMIT');
   return revision;
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 return {accept,current,binding};
}
