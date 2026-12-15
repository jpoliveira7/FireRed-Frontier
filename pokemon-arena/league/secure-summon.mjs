// Internal preview only. Call within the authenticated server serial queue.
// No client amount, result, pity, currency or random generator is accepted.
import {randomInt} from 'node:crypto';
import roster from './secure-summon-roster.mjs';
export const RULES_VERSION='73.0.0:bcc783b5e62c5d5f997cb1e35f886a066f1782a1';
const banners=new Set([150,151,384]);
async function resultFor(db,uid,requestId,row,applied){
 const items=await db.prepare('SELECT species AS id,rank,shiny FROM secure_summon_specimens WHERE uid=? AND request_id=? ORDER BY slot').all(uid,requestId);
 if(items.length!==row.quantity)throw Error('Incomplete summon receipt');
 return {applied,cost:row.cost,balanceAfter:row.balance_after,pity:row.pity,rulesVersion:row.rules_version,items};
}
export async function summonWithEarnedBalls(db,uid,request){
 if(!Number.isSafeInteger(uid)||uid<1||!request||typeof request!=='object'||Array.isArray(request)||Object.keys(request).length!==3||!banners.has(request.banner)||![1,10].includes(request.count)||typeof request.requestId!=='string'||!/^[a-f0-9]{32}$/.test(request.requestId))throw Error('Invalid summon request');
 const {banner,count,requestId}=request,cost=count*20;
 await db.exec('BEGIN IMMEDIATE');
 try{
  if(!await db.prepare('SELECT id FROM users WHERE id=? FOR UPDATE').get(uid))throw Error('Invalid account');
  const old=await db.prepare('SELECT banner,quantity,cost,balance_after,pity,rules_version FROM secure_summon_receipts WHERE uid=? AND request_id=?').get(uid,requestId);
  if(old){
   if(old.banner!==banner||old.quantity!==count)throw Error('Summon request conflict');
   const result=await resultFor(db,uid,requestId,old,false);
   await db.exec('COMMIT');return result;
  }
  const wallet=await db.prepare("SELECT balance FROM secure_wallet WHERE uid=? AND currency='balls' FOR UPDATE").get(uid);
  if(!wallet||wallet.balance<cost)throw Error('Insufficient earned balls');
  const state=await db.prepare('SELECT pity FROM secure_summon_state WHERE uid=? FOR UPDATE').get(uid);
  const draw=roster.draw({count,pity:state?.pity??0,legendId:banner,random:()=>randomInt(0,4294967296)/4294967296});
  const next=wallet.balance-cost,now=Date.now();
  await db.prepare("UPDATE secure_wallet SET balance=? WHERE uid=? AND currency='balls'").run(next,uid);
  await db.prepare("INSERT INTO secure_wallet_ledger(source,reference,uid,currency,delta,balance_after,created) VALUES ('spend',?,?,'balls',?,?,?)").run('summon:v1:'+uid+':'+requestId,uid,-cost,next,now);
  await db.prepare('INSERT INTO secure_summon_receipts(uid,request_id,banner,quantity,cost,balance_after,pity,rules_version,created) VALUES (?,?,?,?,?,?,?,?,?)').run(uid,requestId,banner,count,cost,next,draw.pity,RULES_VERSION,now);
  for(const [slot,item] of draw.result.entries())await db.prepare('INSERT INTO secure_summon_specimens(uid,request_id,slot,species,rank,shiny) VALUES (?,?,?,?,?,?)').run(uid,requestId,slot,item.id,item.rank,item.shiny);
  await db.prepare('INSERT INTO secure_summon_state(uid,pity) VALUES (?,?) ON CONFLICT(uid) DO UPDATE SET pity=excluded.pity').run(uid,draw.pity);
  const result=await resultFor(db,uid,requestId,{quantity:count,cost,balance_after:next,pity:draw.pity,rules_version:RULES_VERSION},true);
  await db.exec('COMMIT');return result;
 }catch(e){await db.exec('ROLLBACK');throw e}
}

function requireAccount(uid){
 if(!Number.isSafeInteger(uid)||uid<1)throw Error('Invalid account');
}
export async function secureSummonInventory(db,uid){
 requireAccount(uid);
 const state=await db.prepare('SELECT pity FROM secure_summon_state WHERE uid=?').get(uid);
 const items=await db.prepare('SELECT species AS id,rank,shiny,COUNT(*) AS quantity FROM secure_summon_specimens WHERE uid=? GROUP BY species,rank,shiny ORDER BY species,rank,shiny LIMIT 1000').all(uid);
 const recent=await db.prepare('SELECT request_id AS "requestId",banner,quantity,cost,created FROM secure_summon_receipts WHERE uid=? ORDER BY created DESC,request_id DESC LIMIT 10').all(uid);
 return {pity:state?.pity??0,items,recent};
}
export async function secureSummonReceipt(db,uid,requestId){
 requireAccount(uid);
 if(typeof requestId!=='string'||!/^[a-f0-9]{32}$/.test(requestId))throw Error('Invalid summon request');
 const row=await db.prepare('SELECT banner,quantity,cost,balance_after,pity,rules_version,created FROM secure_summon_receipts WHERE uid=? AND request_id=?').get(uid,requestId);
 if(!row)return null;
 return {requestId,banner:row.banner,created:row.created,...await resultFor(db,uid,requestId,row,false)};
}
