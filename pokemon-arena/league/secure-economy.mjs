// Internal API only. Never pass client-supplied amounts, sources or references here.
// The caller must independently verify a payment, reward or spend and derive its canonical reference.
// Use the existing server serial queue around this function. Do not call within another transaction.
const currencies=new Set(['crystals','credits','balls','energy']);
const directions={purchase:1,reward:1,spend:-1,refund:1,adjustment:0};
const MAX=1000000000;
export async function walletBalances(db,uid){
 if(!Number.isSafeInteger(uid)||uid<1)throw Error('Invalid account');
 const out={crystals:0,credits:0,balls:0,energy:0};
 for(const row of await db.prepare('SELECT currency,balance FROM secure_wallet WHERE uid=?').all(uid)){
  if(!currencies.has(row.currency)||!Number.isSafeInteger(row.balance)||row.balance<0||row.balance>MAX)throw Error('Invalid wallet state');
  out[row.currency]=row.balance;
 }
 return out;
}
export async function applyWalletEvent(db,{uid,currency,delta,source,reference}){
 if(!Number.isSafeInteger(uid)||uid<1||!currencies.has(currency)||!Number.isSafeInteger(delta)||!delta||Math.abs(delta)>MAX||!Object.hasOwn(directions,source)||(directions[source]&&Math.sign(delta)!==directions[source])||typeof reference!=='string'||!/^[A-Za-z0-9._:-]{1,160}$/.test(reference))throw Error('Invalid wallet event');
 await db.exec('BEGIN IMMEDIATE');
 try{
  // Lock the canonical account row before reading or changing its balance.
  const owner=await db.prepare('SELECT id FROM users WHERE id=? FOR UPDATE').get(uid);
  if(!owner)throw Error('Invalid account');
  const existing=await db.prepare('SELECT uid,currency,delta,balance_after FROM secure_wallet_ledger WHERE source=? AND reference=?').get(source,reference);
  if(existing){
   if(existing.uid!==uid||existing.currency!==currency||existing.delta!==delta)throw Error('Wallet reference conflict');
   await db.exec('COMMIT');
   return {applied:false,balanceAfter:existing.balance_after};
  }
  const row=await db.prepare('SELECT balance FROM secure_wallet WHERE uid=? AND currency=? FOR UPDATE').get(uid,currency);
  const next=(row?.balance||0)+delta;
  if(next<0||next>MAX)throw Error('Wallet balance out of range');
  await db.prepare('INSERT INTO secure_wallet(uid,currency,balance) VALUES (?,?,?) ON CONFLICT(uid,currency) DO UPDATE SET balance=excluded.balance').run(uid,currency,next);
  // A concurrent event for another user cannot reuse a globally unique source/reference.
  // Any unique-key error rolls back the wallet update together with the ledger insert.
  await db.prepare('INSERT INTO secure_wallet_ledger(source,reference,uid,currency,delta,balance_after,created) VALUES (?,?,?,?,?,?,?)').run(source,reference,uid,currency,delta,next,Date.now());
  await db.exec('COMMIT');
  return {applied:true,balanceAfter:next};
 }catch(e){await db.exec('ROLLBACK');throw e}
}
