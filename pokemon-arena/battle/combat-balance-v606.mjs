// Shared, time-bounded stagger resistance. Damage and movement speed are untouched.
export const STAGGER_GAP=2.2, BREAK_WINDOW=2.8;
export function createStagger(){return {hits:0,last:-Infinity,until:0}}
export function protectedStagger(s,t){return t<s.until}
export function underPressure(s,t){return t-s.last<=STAGGER_GAP&&s.hits>=2}
export function registerStagger(s,t,base,committed=false){
 if(committed||protectedStagger(s,t))return {stun:0,broke:false,protected:true};
 if(t-s.last>STAGGER_GAP||t<s.last)s.hits=0;
 s.last=t;s.hits++;
 if(s.hits>=3){s.hits=0;s.until=t+BREAK_WINDOW;return {stun:0,broke:true,protected:true}}
 return {stun:Math.max(0,base)*(s.hits===1?1:.55),broke:false,protected:false};
}
export function rivalPriority(s,t,attack){return protectedStagger(s,t)||!!(attack?.balanceProtected&&attack.phase!=='retreat')}
export function recoveryAfter(kind){return kind==='basic'||kind==='shot'?.14:kind==='rush'||kind==='bolt'?.24:kind==='super'?.36:0}
