// Phase 2 staging: no HTTP endpoint; never trust a client-reported win or balance.
// Only the authenticated server supplies uid. The result and eligibility are read from PostgreSQL.
// Grant at most once per match and account. The proposed reward is deliberately a separate
// non-purchased resource; do not activate until the economy and legacy migration are approved.
import {applyWalletEvent} from './secure-economy.mjs';
export const SECURE_RANKED_WIN_BALLS=1;
export async function claimVerifiedRankedWin(db,uid,matchId,enabledSince){
 // Fail closed until the server supplies a fixed release cutoff; historical matches cannot be farmed.
 if(!Number.isSafeInteger(enabledSince)||enabledSince<=0)throw Error('Reward activation date required');
 if(!Number.isSafeInteger(uid)||uid<1||typeof matchId!=='string'||!/^[a-f0-9]{64}$/.test(matchId))return {eligible:false};
 const result=await db.prepare('SELECT r.a,r.b,r.winner,r.ranked,r.eligible,r.finished FROM results r JOIN reward_log l ON l.match_id=r.id AND l.uid=? WHERE r.id=? AND (r.a=? OR r.b=?)').get(uid,matchId,uid,uid);
 if(!result||!Number.isSafeInteger(result.finished)||result.finished<enabledSince||result.ranked!==1||result.eligible!==1||!((result.winner===0&&result.a===uid)||(result.winner===1&&result.b===uid)))return {eligible:false};
 const wallet=await applyWalletEvent(db,{uid,currency:'balls',delta:SECURE_RANKED_WIN_BALLS,source:'reward',reference:'ranked-win:v1:'+matchId+':'+uid});
 return {eligible:true,...wallet};
}
