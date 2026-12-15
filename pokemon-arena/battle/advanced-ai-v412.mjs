import {chainWeights714} from './rival-director-v714.mjs?v=714000';
import {strategyStyle62,rivalPlan62,biasWeights62} from './rival-strategy-v62.mjs?v=620006';
import {rivalAttackCost} from './combat-balance-v606.mjs?v=610000';
const cap41=(v,a,b)=>Math.max(a,Math.min(b,v));
function memory41(m){return m.ai41??=( {styles:{},last:"",repeat:0} )}
function choice41(m,kind){const a=memory41(m);a.repeat=a.last===kind?Math.min(4,a.repeat+1):1;a.last=kind}
function outcome41(m,kind,result){if(!["melee","quick","ranged","power"].includes(kind)||!["hit","miss","block","evade","immune"].includes(result))return;const a=memory41(m);for(const x of Object.values(a.styles)){x.n*=.94;x.success*=.94}const s=a.styles[kind]??={n:0,success:0};a.defenseRun597=(result==='block'||result==='evade')?(a.lastOutcome===result?Math.min(4,(a.defenseRun597||1)+1):1):0;a.lastOutcome=result;a.outcomeKind=kind;s.n=Math.min(8,s.n+1);s.success=Math.min(s.n,s.success+(result==="hit"?1:0))}
function profile41(base,m,player,enemy,spacing){if(base.label==="Treino")return base;const hard=base.label==="Desafio",a=memory41(m),close=(base.meleeChance||0)>.35;const extra=close?-.48:.22;const bias=cap41(extra+(m.melee>m.ranged+1?.36:0)-(m.chargeTime>.85?.22:0),-.65,.65);return {...base,ai41:a,range:cap41(spacing.preferred+bias,spacing.idle+.12,Math.max(spacing.idle+.12,7)),contact405:spacing.contact,quickBias:cap41(base.quickBias||0,0,hard?.30:.23)}}
export function rivalStyle62(id){return strategyStyle62(id);}
function pick41(p,dist,charge,random=Math.random){const a=p.ai41,contact=p.contact405??1.05,hard=p.label==="Desafio",near=dist<=contact+2.25&&dist>=Math.max(.15,contact-.30),weights={melee:near?cap41((p.meleeChance||.2)*2,.1,1.4):0,quick:.55+(p.quickBias||0)*2+(charge?.85:0),ranged:1,power:charge?.18:.50+(p.powerBias||0)};if(dist>contact+3.5)weights.melee=0;for(const k of Object.keys(weights)){if(weights[k]<=0)continue;const s=a.styles[k];if(s&&s.n>=1.8)weights[k]*=cap41(.65+.85*(s.success+1)/(s.n+2),.65,1.5);if(a.last===k&&a.repeat>=2)weights[k]*=.40;if(k==="power"&&a.last==="power")weights[k]*=.40}if(a.repeat>=2&&weights[a.last]>0)weights[a.last]=0;
 if(a.lastOutcome==='immune'&&weights[a.outcomeKind])weights[a.outcomeKind]*=.12;
 if(a.lastOutcome==='evade'&&a.outcomeKind==='quick')weights.power*=hard?1.55:1.25;
 if(a.lastOutcome==='block'&&near&&a.outcomeKind!=='melee')weights.melee*=1.22;
 if(a.lastOutcome==="block"||a.lastOutcome==="evade"){const k=a.outcomeKind;if(weights[k]>0)weights[k]*=hard?.46:.68;if(near&&k!=="melee")weights.melee*=1.24;if(k!=="quick")weights.quick*=1.18;}
 if(a.lastOutcome==="miss"&&a.outcomeKind==="melee"&&!near)weights.ranged*=1.24;
 if(hard&&charge&&dist>contact+2.25)weights.quick*=1.24;
 if(a.lastOutcome==='miss'&&weights[a.outcomeKind]>0)weights[a.outcomeKind]*=hard?.48:.72;
 // Reward range-appropriate pressure without shortening telegraphed attack windows.
 if(near&&charge)weights.power*=.55;
 if(dist<contact+.5&&!charge){weights.melee*=1.22;weights.power*=.82;}
 if(a.lastOutcome==='immune'&&a.outcomeKind==='ranged')weights.quick*=1.15;
 if(a.lastOutcome==='block'&&a.outcomeKind==='power')weights.quick*=1.20;
 if(dist>contact+3.5&&!charge)weights.ranged*=1.22;

 if(a.defenseRun597>=2&&p.label!=='Treino'){
  const bias=(hard?.20:.13)*Math.min(3,a.defenseRun597);
  if(a.lastOutcome==='block'){
   weights.quick*=1+bias*.35;weights.power*=1+bias*.75;
  }else if(a.lastOutcome==='evade'){
   if(near)weights.melee*=1+bias;
   else if(!charge)weights.power*=1+bias;
   weights[a.outcomeKind]*=1-.5*bias;
  }
 }
 if(a.phase482&&a.open482&&a.last!=='power'&&(p.energyBudget??100)>=rivalAttackCost('power')){
  a.open482=false;
  return {kind:'power',signature482:true,wind:Math.max(1.7,p.wind*1.48),launch:p.launch+.10,velocity:1.04,power:1.22,aim:0}
 }
 if(a.phase482){weights.quick*=1.24;weights.melee*=1.22}
 Object.assign(weights,biasWeights62(weights,a.plan62||rivalPlan62(a.style62,{},hard),{near,charge,hard}));
 if(a.prefer482==='ranged')weights.melee*=1.4;
 if(a.prefer482==='melee')weights.ranged*=1.35;
 if(p.director714){for(const k of Object.keys(weights))weights[k]*=p.director714.weights[k]??1;Object.assign(weights,chainWeights714(weights,p.follow714,dist,contact));}for(const k of Object.keys(weights))if(rivalAttackCost(k)>(p.energyBudget??100))weights[k]=0;if(!Object.values(weights).some(v=>v>0)){if((p.energyBudget??100)>=rivalAttackCost('quick'))weights.quick=1;else return null;}
 let roll=cap41(random(),0,.999999)*Object.values(weights).reduce((x,y)=>x+y,0);let kind="ranged";for(const k of Object.keys(weights)){roll-=weights[k];if(roll<0){kind=k;break}}const w=p.wind,l=p.launch,aim=p.aim;return kind==="melee"?{kind,wind:Math.max(.85,w*.88),launch:.38,power:.95,aim:0}:kind==="quick"?{kind,wind:Math.max(hard?.82:.90,w*.88),launch:l,velocity:1.10,power:.80,aim}:kind==="power"?{kind,wind:w*1.35,launch:l+.08,velocity:.85,power:1.22,aim:aim*.7}:{kind,wind:w,launch:l,velocity:1,power:1,aim}}
export {memory41,choice41,outcome41,profile41,pick41};


export function tactics482(profile,mind,foe,hp,announce){
 if(profile.label==='Treino')return;
 const a=memory41(mind);profile.ai41=a;a.style62=rivalStyle62(foe.id);
 const plan=a.plan62=rivalPlan62(a.style62,mind,profile.label==='Desafio');
 profile.range=cap41(profile.range+plan.range,Math.max(1.8,(profile.contact405||1.05)+.38),7);
 profile.flank62=plan.flank;
 a.prefer482=mind.repeat>=2?mind.lastKind:'';
 if(foe.boss&&!a.phase482&&hp>0&&hp<=foe.max*.5){
  a.phase482=a.open482=true;
  announce('FASE 2');
 }
 if(a.phase482)profile.range=cap41(profile.range-.35,Math.max(1.8,(profile.contact405||1.05)+.38),7);
}
export function ready482(dodge,counter,stun,recovery){
 return dodge>0&&counter>0&&stun<=0&&recovery<=0?.53:.30
}
