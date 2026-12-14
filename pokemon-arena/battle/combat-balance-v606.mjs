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

// Tactical preview: resource pressure without changing the tutorial or attack animations.
export function tacticalBasicCost(kind){return kind==='shot'?10:8}
export function tacticalEnergyRate({charge=false,active=null,playerStun=0,dodge=0,guard=0,recovery=0}={}){if(active||playerStun>0||dodge>0||guard>0||recovery>0)return 0;return charge?15:4}
export function tacticalRecovery(kind,broken=false){return Math.max(broken?.75:0,kind==='guard'?.25:kind==='basic'||kind==='shot'?.38:kind==='rush'||kind==='bolt'?.55:kind==='super'?.80:0)}

// Team-wide rival energy: paid once at commitment, no refunds on interruption.
export const rivalAttackCost=kind=>({quick:10,melee:12,ranged:18,power:30}[kind]??18);
export const createRivalEnergy=()=>({value:100,charging:false});
export function spendRivalEnergy(s,cost){if(!s)return true;if(!Number.isFinite(cost)||cost<0||s.value<cost)return false;s.value=Math.max(0,s.value-cost);if(s.value<=16)s.charging=true;return true}
export function stepRivalEnergy(s,dt,{busy=false,slow=false}={}){if(!s)return;if(s.value<=16)s.charging=true;if(!busy){s.value=Math.min(100,s.value+Math.max(0,dt)*(s.charging?15:4)*(slow?.65:1));if(s.value>=42)s.charging=false;}}
export function tacticalComboDamage(n,combo){return Math.max(1,Math.round(n*[1,.84,.68,.52][Math.max(0,Math.min(3,Math.floor(combo||1)-1))]))}
