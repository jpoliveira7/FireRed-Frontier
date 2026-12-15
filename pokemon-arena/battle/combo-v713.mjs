// Confirmed contacts, bounded chain cancels and fair close-range clashes.
export const COMBO713=Object.freeze({limit:4,window:2.1,clashWindow:.12,clashRecovery:.48});
const attackKinds=['basic','rush','shot','bolt'];
export function chainReady713(a,queue,combo){
 return !!a&&attackKinds.includes(a.kind)&&!a.comboBroken&&!a.pressureBreak&&a.hit&&a.confirmed713===true&&queue.length>0&&combo<COMBO713.limit&&a.t/a.dur>=.80;
}
export function chainDuration713(card,chain,previousKind){
 if(!attackKinds.includes(card.kind)||!chain)return card.dur;
 const varied=previousKind&&previousKind!==card.kind;
 return Math.max(.40,card.dur*(varied?.86:.94));
}
export function chainRecovery713(kind,broken=false){
 if(broken)return .75;
 return ({basic:.22,shot:.24,rush:.36,bolt:.38,guard:.25,super:.80})[kind]??.36;
}
export function clash713(a,b,distance,contact){
 if(!a||!b||!['basic','rush'].includes(a.kind)||b.kind!=='melee'||b.phase!=='strike'||b.hit||a.counter||b.balanceProtected||a.pressureBreak)return false;
 const left=b.launch-b.t;
 return left>=-.025&&left<=COMBO713.clashWindow&&distance<=contact+.25;
}
export function linkLabel713(combo,kind,prior){
 return combo<2?'':prior&&kind!==prior?'COMBO MISTO':'COMBO';
}
