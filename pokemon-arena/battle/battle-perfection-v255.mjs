export function terminalPhase(pHP,eHP,remaining,lesson=false){if(lesson)return null;if(eHP<=0)return 'enemy-ko';if(pHP<=0)return 'player-ko';if(remaining<=0)return 'result';return null}
export function frameDelta(now,previous,step=1/60){if(!Number.isFinite(now)||!Number.isFinite(previous)||previous<=0)return step;return Math.max(0,Math.min(.10,(now-previous)/1000))}
export function hudDue(force,state,pi,ei,elapsed,prev){return force||state!==prev.state||pi!==prev.pi||ei!==prev.ei||elapsed<prev.elapsed||elapsed-prev.elapsed>=.075}
export function capturePresentationKey(can,heal,balls,potions){return JSON.stringify([can,heal,balls.balls||0,balls.great||0,balls.ultra||0,potions.potion||0,potions.superPotion||0])}
