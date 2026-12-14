/* Adventure progression; separate from combat energy. */
(function(g){
'use strict';
const MAX=6,STEP=1800000,PRICE=150,BUY_MAX=2,POOL=[6,94,448,149,248,887,937,658,1006,959,150,384];
const int=(v,d=0)=>Number.isSafeInteger(v)&&v>=0?v:d;
function normalize(raw,level,now=Date.now()){
 const r=raw&&typeof raw==='object'?raw:{},clock=Math.max(int(now),int(r.clock)),day=Math.floor(clock/86400000),lv=Math.max(1,int(level,1)),oldLevel=Math.max(1,int(r.level,lv));
 let energy=Math.min(MAX,int(r.energy,MAX)),anchor=Math.min(clock,int(r.anchor,clock));
 if(energy<MAX){const ticks=Math.floor((clock-anchor)/STEP);if(ticks>0){energy=Math.min(MAX,energy+ticks);anchor+=ticks*STEP;}}
 if(lv>oldLevel){energy=MAX;anchor=clock}
 if(energy===MAX)anchor=clock;
 return {energy,anchor,clock,level:Math.max(lv,oldLevel),xp:int(r.xp),day,bought:r.day===day?Math.min(BUY_MAX,int(r.bought)):0,daily:r.day===day&&['spent','won'].includes(r.daily)?r.daily:'ready'};
}
function spend(p){if(p.energy<1)return false;if(p.energy===MAX)p.anchor=p.clock;p.energy--;return true}
function refill(p){p.energy=MAX;p.anchor=p.clock}
function book(p,credits){if(p.energy>MAX-3||p.bought>=BUY_MAX||credits<PRICE)return false;p.energy+=3;p.bought++;if(p.energy===MAX)p.anchor=p.clock;return true}
function saga(p,first,id){if(first&&(id+1)%40===0){refill(p);return true}return false}
function dailyStart(p){if(p.daily!=='ready')return false;p.daily='spent';return true}
function dailyWin(p,day){if(p.day!==day||p.daily!=='spent')return false;p.daily='won';p.xp+=50;return true}
function view(p){return {energy:p.energy,max:MAX,seconds:p.energy===MAX?0:Math.max(0,Math.ceil((p.anchor+STEP-p.clock)/1000)),bought:p.bought,buyMax:BUY_MAX,price:PRICE,daily:p.daily,day:p.day,foe:POOL[p.day%POOL.length]}}
g.ArenaAdventure63=Object.freeze({MAX,STEP,PRICE,BUY_MAX,normalize,spend,refill,book,saga,dailyStart,dailyWin,view});
})(globalThis);
