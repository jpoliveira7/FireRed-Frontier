const ArenaCombat=(()=>{
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const profiles={easy:{reaction:.38,interval:2.55,guard:.18,dodge:.10,pace:.55},normal:{reaction:.18,interval:1.75,guard:.40,dodge:.32,pace:.73},hard:{reaction:.08,interval:1.20,guard:.68,dodge:.55,pace:.91}};
function radius(f){return clamp(29+(f.d.hp-110)*.12+(f.mega?6:0),24,49)}
function gap(a,b){return radius(a)+radius(b)+12}
function sweep(x1,y1,x2,y2,x,y,r){let dx=x2-x1,dy=y2-y1,t=clamp(((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x1+dx*t-x,y1+dy*t-y)<=r}
function forward(a,b,q,range,width){let dx=b.x-a.x,dy=b.y-a.y,along=dx*q.x+dy*q.y,cross=Math.abs(dx*q.y-dy*q.x);return along>=0&&along<=range&&cross<=width+radius(b)*.35}
function damageValue(as,bs,p,mult,lvA,lvB,power=1,variance=1){if(mult<=0)return 0;let gap=clamp(Math.pow(1.085,lvA-lvB),.045,5);return Math.max(1,Math.round(as.atk*p*Math.min(mult,4)*power*.48*variance*gap/bs.def))}
function state(f,context){if(context.finished)return 'finished';if(context.countdown>0)return 'ready';if(f.hp<=0)return 'ko';if(f.special)return 'special';if(f.dashLeft>0)return 'dash';if(f.channel)return 'channel';if(f.guard)return 'guard';if(f.action)return 'windup';if(f.recover>0)return 'recover';return 'neutral'}
function score(m,d,factor,energy,vulnerable){if(!m||factor===0||energy<m.cost)return -Infinity;const distance=d<=m.range*.9?1:d<=m.range?0.65:.10;return m.p*factor*distance*(vulnerable?1.25:1)/(1+m.cost*.027)}
function trainingReward(t,done){return done?{xp:35,credits:15}:null}
return {profiles,radius,gap,sweep,forward,damageValue,state,score,trainingReward}
})();
