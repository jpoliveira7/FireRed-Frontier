export function nextCombo(combo,timer){return timer>0?Math.min(4,combo+1):1}
export function comboOutcome(combo,timer,kind,already,blocked,immune){if(blocked||immune)return {combo:0,timer:0,broken:true};if(kind==='super')return {combo:0,timer:0,broken:false};return {combo:already?combo:nextCombo(combo,timer),timer:3.4,broken:false}}
export function canChain(active,queue,combo){return !!active&&active.kind!=='guard'&&active.kind!=='super'&&!active.comboBroken&&queue.length<2&&combo+queue.length+(active.comboStarted?0:1)<4}
export function perfectGuard(guard,training=false){return guard>0&&(training||guard>=.60)}
export function counterEligible(ready,kind){return ready>0&&kind!=='guard'&&kind!=='super'}
