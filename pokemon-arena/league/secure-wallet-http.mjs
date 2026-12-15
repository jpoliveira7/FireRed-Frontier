import {walletBalances} from './secure-economy.mjs';
import {claimVerifiedRankedWin} from './secure-rewards.mjs';
import {summonWithEarnedBalls,secureSummonInventory,secureSummonReceipt} from './secure-summon.mjs';
const paths=new Set(['/api/secure-wallet','/api/secure-wallet/claim-ranked','/api/secure-wallet/summon','/api/secure-wallet/inventory','/api/secure-wallet/receipt']);
export const isSecureWalletRoute=route=>paths.has(route);
export function secureWalletCutoff(env=process.env,now=Date.now()){
 if(env.ARENA_SECURE_WALLET_ENABLED!=='1'||typeof env.ARENA_SECURE_WALLET_SINCE!=='string'||!/^\d{13}$/.test(env.ARENA_SECURE_WALLET_SINCE))return null;
 const n=Number(env.ARENA_SECURE_WALLET_SINCE);
 return Number.isSafeInteger(n)&&n>0&&n<=now?n:null;
}
export function secureSummonEnabled(env=process.env,now=Date.now()){
 return secureWalletCutoff(env,now)!==null&&env.ARENA_SECURE_SUMMON_ENABLED==='1';
}
// Invoked only inside the server's serial queue after session authentication.
// The UID, origin, environment and rate limiter must come from trusted server context.
export async function secureWalletHttp({db,uid,method,route,body,approved,demo,limit,env=process.env,now=Date.now()}){
 const cutoff=secureWalletCutoff(env,now);
 const reply=(status,value)=>({status,value});
 if(demo||cutoff===null)return reply(503,{error:'Carteira protegida indisponível'});
 if(!approved)return reply(403,{error:'Origem inválida'});
 if(!Number.isSafeInteger(uid)||uid<1)return reply(401,{error:'Inicia sessão'});
 if(!limit('secure-wallet:'+uid,20))return reply(429,{error:'Tenta mais tarde'});
 if(route==='/api/secure-wallet'&&method==='GET')return reply(200,{balances:await walletBalances(db,uid)});
 if(route==='/api/secure-wallet/inventory'||route==='/api/secure-wallet/receipt'){
  if(!secureSummonEnabled(env,now))return reply(503,{error:'Invocações protegidas indisponíveis'});
  if(route.endsWith('/inventory')){
   if(method!=='GET')return reply(405,{error:'Método inválido'});
   return reply(200,await secureSummonInventory(db,uid));
  }
  if(method!=='POST')return reply(405,{error:'Método inválido'});
  if(!body||Object.keys(body).length!==1||typeof body.requestId!=='string'||!/^[a-f0-9]{32}$/.test(body.requestId))return reply(400,{error:'Pedido inválido'});
  const receipt=await secureSummonReceipt(db,uid,body.requestId);
  return receipt?reply(200,receipt):reply(404,{error:'Invocação não encontrada'});
 }
 if(route==='/api/secure-wallet/summon'){
  if(!secureSummonEnabled(env,now))return reply(503,{error:'Invocações protegidas indisponíveis'});
  if(method!=='POST')return reply(405,{error:'Método inválido'});
  try{return reply(200,await summonWithEarnedBalls(db,uid,body))}
  catch(e){
   if(e.message==='Invalid summon request')return reply(400,{error:'Pedido inválido'});
   if(e.message==='Insufficient earned balls')return reply(409,{error:'Pokébolas protegidas insuficientes'});
   if(e.message==='Summon request conflict')return reply(409,{error:'Pedido de invocação em conflito'});
   throw e;
  }
 }
 if(route!=='/api/secure-wallet/claim-ranked'||method!=='POST')return reply(405,{error:'Método inválido'});
 if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).length!==1||typeof body.matchId!=='string'||!/^[a-f0-9]{64}$/.test(body.matchId))return reply(400,{error:'Pedido inválido'});
 const result=await claimVerifiedRankedWin(db,uid,body.matchId,cutoff);
 if(!result.eligible)return reply(409,{error:'Recompensa indisponível'});
 return reply(200,{applied:result.applied,balances:await walletBalances(db,uid)});
}
