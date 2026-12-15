// Node 22.13+ SQLite adapter; one private DB, durable transactions.
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,chmodSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {normalizePolicy} from './server.mjs';
import {RELEASE_POLICY} from '../../pokemon-arena/ads/commercial-launch-v7314.mjs';
export function createSQLiteStore(file){
 file=resolve(file);mkdirSync(dirname(file),{recursive:true,mode:0o700});
 const db=new DatabaseSync(file);chmodSync(file,0o600);
 db.exec("PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS state (id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, policy TEXT NOT NULL); CREATE TABLE IF NOT EXISTS events(revision INTEGER PRIMARY KEY, at INTEGER NOT NULL, action TEXT NOT NULL)");
 db.prepare('INSERT OR IGNORE INTO state VALUES(1,0,?)').run(JSON.stringify(normalizePolicy(RELEASE_POLICY)));
 const read=()=>{const r=db.prepare('SELECT revision,policy FROM state WHERE id=1').get();return {revision:r.revision,policy:normalizePolicy(JSON.parse(r.policy)),history:db.prepare('SELECT revision,at,action FROM events ORDER BY revision DESC LIMIT 200').all().reverse()}};
 function change(revision,mutate,stop=false){
  db.exec('BEGIN IMMEDIATE');
  try{const row=db.prepare('SELECT revision,policy FROM state WHERE id=1').get();if(!stop&&revision!==row.revision)throw Object.assign(Error('revision-conflict'),{status:409});
   let p,action=stop?'emergency-stop':'policy-update';try{p=normalizePolicy(JSON.parse(row.policy))}catch(e){if(!stop)throw e;p=normalizePolicy(RELEASE_POLICY);action='recovery-stop'}
   const next=normalizePolicy(mutate(p)),r=row.revision+1;if(!Number.isSafeInteger(r))throw Error('revision-overflow');
   db.prepare('UPDATE state SET revision=?,policy=? WHERE id=1').run(r,JSON.stringify(next));db.prepare('INSERT INTO events VALUES(?,?,?)').run(r,Date.now(),action);const state=read();db.exec('COMMIT');return state;
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 return {read:async()=>read(),change:async(revision,mutate)=>change(revision,mutate),stop:async()=>change(null,p=>({...p,mode:'disabled',emergencyStop:true}),true),close:()=>db.close()};
}
