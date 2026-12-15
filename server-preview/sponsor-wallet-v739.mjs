// Server-only preview wallet. Never import into the game or use as a live balance.
import {DatabaseSync} from 'node:sqlite';
import {openSponsorGateway} from './sponsor-gateway-v737.mjs';
const valid=s=>typeof s==='string'&&s.length>0&&s.length<=120&&/^[A-Za-z0-9._:-]+$/.test(s);
export function openSponsorWallet(path,options={}){
 // Both connections must point to the same persistent database.
 if(typeof path!=='string'||!path.trim()||path===':memory:'||path.startsWith('file:'))throw new Error('Persistent preview database required');
 const gateway=openSponsorGateway(path,options);
 let db;
 try{
 db=new DatabaseSync(path);
 db.exec('PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON; BEGIN IMMEDIATE;');
 db.exec(`
 CREATE TABLE IF NOT EXISTS preview_wallet_entries(
 attempt TEXT PRIMARY KEY REFERENCES grants(attempt),
 account TEXT NOT NULL,
 currency TEXT NOT NULL CHECK(currency IN('yen','energy','ball')),
 amount INTEGER NOT NULL CHECK(amount>0),
 day INTEGER NOT NULL
 );
 CREATE INDEX IF NOT EXISTS preview_wallet_account ON preview_wallet_entries(account,currency);
 CREATE TRIGGER IF NOT EXISTS sponsor_credit_preview AFTER INSERT ON grants
 BEGIN
 INSERT INTO preview_wallet_entries(attempt,account,currency,amount,day)
 VALUES(NEW.attempt,NEW.account,NEW.offer,NEW.amount,NEW.day);
 END;
 INSERT INTO preview_wallet_entries(attempt,account,currency,amount,day)
 SELECT g.attempt,g.account,g.offer,g.amount,g.day FROM grants g
 WHERE NOT EXISTS(SELECT 1 FROM preview_wallet_entries w WHERE w.attempt=g.attempt);
 COMMIT;`);
 }catch(e){try{db?.exec('ROLLBACK')}catch{};db?.close();gateway.close();throw e}
 function balance(account){
  // Account must be derived from an authenticated server session by the future HTTP layer.
  if(!valid(account))return null;
  const totals={yen:0,energy:0,ball:0};
  for(const row of db.prepare('SELECT currency,SUM(amount) AS total FROM preview_wallet_entries WHERE account=? GROUP BY currency').all(account))totals[row.currency]=row.total;
  return {preview:true,spendable:false,totals};
 }
 function reconcile(){
  const missing=db.prepare('SELECT count(*) AS n FROM grants g LEFT JOIN preview_wallet_entries w ON g.attempt=w.attempt WHERE w.attempt IS NULL').get().n;
  const mismatched=db.prepare('SELECT count(*) AS n FROM preview_wallet_entries w LEFT JOIN grants g ON g.attempt=w.attempt WHERE g.attempt IS NULL OR w.account<>g.account OR w.currency<>g.offer OR w.amount<>g.amount OR w.day<>g.day').get().n;
  return {ok:missing===0&&mismatched===0,missing,mismatched};
 }
 return Object.freeze({preference:gateway.preference,begin:gateway.begin,cancel:gateway.cancel,status:gateway.status,claim:gateway.claim,balance,reconcile,close:()=>{try{gateway.close()}finally{db.close()}}});
}
