// Original procedural battle score and elemental audio recipes. No external music.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
export function volume725(v,fallback=100){return clamp(Number.isFinite(v)?v:fallback,0,100)/100}
const profiles=Object.freeze({
 normal:[290,85,1600,'triangle'],fire:[105,65,950,'triangle'],water:[460,155,2800,'sine'],grass:[880,620,3900,'triangle'],electric:[910,170,4800,'sawtooth'],
 ice:[1520,840,5600,'sine'],rock:[155,48,720,'triangle'],ground:[95,37,410,'sine'],fighting:[240,62,1400,'triangle'],psychic:[430,810,2200,'sine'],
 ghost:[580,133,1050,'sine'],steel:[1260,560,2900,'triangle'],dragon:[275,62,960,'triangle'],poison:[426,81,1260,'sine'],
 bug:[860,190,3600,'triangle'],fairy:[980,1490,3100,'sine'],dark:[146,49,690,'triangle'],flying:[320,115,3950,'sine']
});
export function elementalLaunch725(type,kind){
 const [f,end,air,w]=Object.hasOwn(profiles,type)?profiles[type]:profiles.normal;
 const big=kind==='super'||kind==='power',d=big?.36:.19;
 return [{f,end,d,v:w==='sawtooth'?.045:.072,w,delay:0},{f:air,end:Math.max(100,air*.26),d:d+.035,v:big?.12:.082,w:'noise',delay:0},...(big?[{f:f*.5,end:Math.max(35,end*.5),d:.42,v:.055,w:'triangle',delay:.06}]:[])];
}
export function fallbackCry725(id){
 const n=Number.isSafeInteger(id)&&id>0?id:25,seed=(Math.imul(n,2654435761)>>>0);
 const base=220+(seed%860),a=1.16+((seed>>>12)%50)/100,b=.60+((seed>>>20)%35)/100;
 return [base,base*a,base*b].map((f,i)=>({f,end:f*(i===1?1.12:.72),d:.11+(seed%5)*.008,v:.052,w:'triangle',delay:i*.083}));
}
export function battleMood725({playerHP=1,enemyHP=1,superMove=false,sequence=false}={}){
 if(sequence)return 'intro';
 if(superMove)return 'climax';
 if(Math.min(clamp(playerHP,0,1),clamp(enemyHP,0,1))<=.28)return 'urgent';
 return 'battle';
}
const patterns={intro:[0,7,12,10],battle:[0,7,3,10,0,12,7,5],urgent:[0,0,3,7,0,5,10,7],climax:[0,12,7,15,12,19,15,7]};
const tempos={intro:.72,battle:.43,urgent:.30,climax:.25};
export function scoreStep725(index,mood='battle',arena=0){
 const mode=Object.hasOwn(patterns,mood)?mood:'battle',p=patterns[mode],step=Math.max(0,Math.floor(Number.isFinite(index)?index:0));
 const root=110*2**((Math.max(0,Math.floor(Number.isFinite(arena)?arena:0))%5)/12),note=p[step%p.length];
 const beat=tempos[mode],f=root*2**(note/12),v=mode==='intro'?.012:.018;
 const notes=[{f,end:f*.999,d:beat*.85,v,w:'triangle',delay:0}];
 if(step%2===0)notes.push({f:root*.5,end:root*.5,d:beat*1.6,v:.022,w:'sine',delay:0});
 if(mode==='urgent'||mode==='climax')notes.push({f:145,end:45,d:.11,v:.022,w:'sine',delay:0});
 return {beat,notes};
}
