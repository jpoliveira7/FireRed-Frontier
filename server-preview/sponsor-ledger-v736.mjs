// Server-only reference implementation. Never import from game.html.
// Isolated preview credits, not game currency. Real providers remain disabled.
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import {OFFERS} from '../pokemon-arena/ads/sponsor-preview-v735.mjs';
const DAY=86400000, TTL=300000;
const day=t=>Math.floor(t/DAY);
const valid=s=>typeof s==='string'&&s.length>0&&s.length<=200;
export function openSponsorLedger(path,{now=Date.now,verifyReceipt=async()=>null}={}){
 const db=new DatabaseSync(path);
 db.exec(`PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS preferences(account TEXT PRIMARY KEY,allowed INTEGER NOT NULL CHECK(allowed IN(0,1)));
 CREATE TABLE IF NOT EXISTS attempts(id TEXT PRIMARY KEY,account TEXT NOT NULL,offer TEXT NOT NULL,started INTEGER NOT NULL,expires INTEGER NOT NULL,state TEXT NOT NULL CHECK(state IN('pending','cancelled','expired','granted')));
 CREATE UNIQUE INDEX IF NOT EXISTS one_pending ON attempts(account) WHERE state='pending';
 CREATE TABLE IF NOT EXISTS grants(attempt TEXT PRIMARY KEY REFERENCES attempts(id),event TEXT UNIQUE NOT NULL,account TEXT NOT NULL,offer TEXT NOT NULL,amount INTEGER NOT NULL,day INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS grant_cap ON grants(account,offer,day);`);
 const get=(sql,...args)=>db.prepare(sql).get(...args);
 const run=(sql,...args)=>db.prepare(sql).run(...args);
 const tx=fn=>{db.exec('BEGIN IMMEDIATE');try{const v=fn();db.exec('COMMIT');return v}catch(e){db.exec('ROLLBACK');throw e}};
 const allowed=a=>get('SELECT allowed FROM preferences WHERE account=?',a)?.allowed===1;
 const used=(a,o,t)=>get('SELECT count(*) AS n FROM grants WHERE account=? AND offer=? AND day=?',a,o,day(t)).n;
 function preference(account,value){if(!valid(account)||typeof value!=='boolean')return false;
 return tx(()=>{run('INSERT INTO preferences VALUES(?,?) ON CONFLICT(account) DO UPDATE SET allowed=excluded.allowed',account,+value);
 if(!value)run("UPDATE attempts SET state='cancelled' WHERE account=? AND state='pending'",account);return true})}
 function begin(account,offer){if(!valid(account)||!Object.hasOwn(OFFERS,offer))return null;
 return tx(()=>{const t=now();run("UPDATE attempts SET state='expired' WHERE account=? AND state='pending' AND expires<=?",account,t);
 if(!allowed(account)||used(account,offer,t)>=OFFERS[offer].limit||get("SELECT id FROM attempts WHERE account=? AND state='pending'",account))return null;
 const id=randomUUID();run("INSERT INTO attempts VALUES(?,?,?,?,?,'pending')",id,account,offer,t,t+TTL);return {id,offer,expires:t+TTL}})}
 function cancel(account,id){if(!valid(account)||!valid(id))return false;
 return tx(()=>run("UPDATE attempts SET state='cancelled' WHERE id=? AND account=? AND state='pending'",id,account).changes===1)}
 async function claim(receipt){
 // Adapter MUST authenticate a provider server-to-server callback, bind its subject and
 // placement to this attempt, and namespace event IDs. No client-supplied account accepted.
 let proof;try{proof=await verifyReceipt(receipt)}catch{return false}
 if(!proof||![proof.attempt,proof.event,proof.account,proof.offer].every(valid)||!Number.isSafeInteger(proof.completedAt))return false;
 return tx(()=>{const t=now(),a=get('SELECT * FROM attempts WHERE id=?',proof.attempt);
 if(!a||a.state!=='pending'||a.account!==proof.account||a.offer!==proof.offer||!allowed(a.account)||t>=a.expires||proof.completedAt<a.started||proof.completedAt>t||day(a.started)!==day(t)||used(a.account,a.offer,t)>=OFFERS[a.offer].limit||get('SELECT event FROM grants WHERE event=?',proof.event))return false;
 run('INSERT INTO grants VALUES(?,?,?,?,?,?)',a.id,proof.event,a.account,a.offer,OFFERS[a.offer].amount,day(t));
 run("UPDATE attempts SET state='granted' WHERE id=?",a.id);return true})}
 function status(account){if(!valid(account))return null;const t=now();return {allowed:allowed(account),used:Object.fromEntries(Object.keys(OFFERS).map(o=>[o,used(account,o,t)]))}}
 return Object.freeze({preference,begin,cancel,claim,status,close:()=>db.close()});
}
