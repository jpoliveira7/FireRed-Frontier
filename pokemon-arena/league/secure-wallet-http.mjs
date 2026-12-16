import {walletBalances} from './secure-economy.mjs';
import {claimVerifiedRankedWin} from './secure-rewards.mjs';
const paths=new Set(['/api/secure-wallet','/api/secure-wallet/claim-ranked','/api/secure-wallet/claim-pending']);
export const isSecureWalletRoute=route=>paths.has(route);
export function secureWalletCutoff(env=process.env,now=Date.now()){
 if(env.ARENA_SECURE_WALLET_ENABLED!=='1'||typeof env.ARENA_SECURE_WALLET_SINCE!=='string'||!/^\d{13}$/.test(env.ARENA_SECURE_WALLET_SINCE))return null;
 const n=Number(env.ARENA_SECURE_WALLET_SINCE);
 return Number.isSafeInteger(n)&&n>0&&n<=now?n:null;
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
 if(route==='/api/secure-wallet/claim-pending'&&method==='POST'){
  if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).length)return reply(400,{error:'Pedido inválido'});
  const matches=await db.prepare("SELECT r.id FROM results r JOIN reward_log l ON l.match_id=r.id AND l.uid=? WHERE r.ranked=1 AND r.eligible=1 AND r.finished>=? AND ((r.a=? AND r.winner=0) OR (r.b=? AND r.winner=1)) AND NOT EXISTS (SELECT 1 FROM secure_wallet_ledger w WHERE w.source='reward' AND w.reference=('ranked-win:v1:' || r.id || ':' || CAST(? AS text))) ORDER BY r.finished,r.id LIMIT 10").all(uid,cutoff,uid,uid,uid);
  let claimed=0;
  for(const match of matches){const result=await claimVerifiedRankedWin(db,uid,match.id,cutoff);if(result.eligible&&result.applied)claimed++}
  return reply(200,{claimed,balances:await walletBalances(db,uid)});
 }
 if(route!=='/api/secure-wallet/claim-ranked'||method!=='POST')return reply(405,{error:'Método inválido'});
 if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).length!==1||typeof body.matchId!=='string'||!/^[a-f0-9]{64}$/.test(body.matchId))return reply(400,{error:'Pedido inválido'});
 const result=await claimVerifiedRankedWin(db,uid,body.matchId,cutoff);
 if(!result.eligible)return reply(409,{error:'Recompensa indisponível'});
 return reply(200,{applied:result.applied,balances:await walletBalances(db,uid)});
}
