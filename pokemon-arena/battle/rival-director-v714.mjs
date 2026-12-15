// Public-event rival director: bounded attack chains and visible paid defense.
const cap=(x,a,b)=>Math.max(a,Math.min(b,x));
export const styles714=Object.freeze({
 aggressive:{range:-.48,flank:.34,chain:.78,guard:.14,melee:1.55,quick:1.16,ranged:.74,power:1.05},
 defensive:{range:.40,flank:.27,chain:.30,guard:.64,melee:.72,quick:.94,ranged:1.16,power:1.16},
 opportunist:{range:-.12,flank:.66,chain:.62,guard:.24,melee:1.15,quick:1.43,ranged:.92,power:.85},
 technical:{range:.24,flank:.48,chain:.48,guard:.36,melee:.83,quick:1.02,ranged:1.36,power:1.23}
});
export function rivalDirector714(style,observed={},spacing={contact:1.05,idle:1.75,preferred:3.4},energy=100){
 const s=styles714[style]||styles714.technical,far=(observed.ranged||0)>(observed.melee||0)+1.4,close=(observed.melee||0)>(observed.ranged||0)+1.4;
 const guard=cap(s.guard+(close?.08:0),.08,.72);
 return {range:cap(spacing.preferred+s.range+(far?-.35:close?.30:0)+(energy<24?.55:0),spacing.idle+.08,7),flank:s.flank,guard,chain:s.chain,weights:{melee:s.melee,quick:s.quick,ranged:s.ranged,power:s.power}};
}
export function guardIntent714({attack,elapsed,last=-Infinity,energy,busy=false,stun=0,dist,contact=1.05,chance=.3,random=Math.random}){
 if(busy||stun>0||energy<8||elapsed-last<2.8||!attack||attack.hit||attack.launched||attack.kind==='super'||attack.kind==='guard')return false;
 const phase=attack.t/Math.max(.01,attack.dur);
 if(phase<.26||phase>.42||(['basic','rush'].includes(attack.kind)&&dist>contact+2.25))return false;
 return random()<chance;
}
export function chainIntent714({attack,elapsed,energy,dist,contact=1.05,count=0,chainChance=.5,random=Math.random}){
 if(!attack?.cleanHit714||attack.kind==='power'||attack.feint712||count>=2||energy<18||dist>contact+4||random()>=chainChance)return null;
 const near=dist<=contact+2.25,kind=attack.kind==='melee'?'quick':near?'melee':'quick';
 return {kind,expires:elapsed+1.25,delay:.22,count:count+1};
}
export function chainWeights714(weights,plan,dist,contact=1.05){
 const w={...weights};if(!plan)return w;
 if(plan.kind==='melee'&&dist>contact+2.25)return w;
 if(w[plan.kind]>0)w[plan.kind]*=3.4;
 return w;
}
