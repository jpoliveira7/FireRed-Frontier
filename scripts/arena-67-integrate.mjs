import {readFileSync,writeFileSync} from 'node:fs';
import vm from 'node:vm';
(function integrate(){
 const root="pokemon-arena/",read=p=>readFileSync(p,"utf8"),write=(p,s)=>writeFileSync(p,s);
 const patch=(s,a,b)=>{if(!s.includes(a))throw Error("Missing patch anchor: "+a.slice(0,180));return s.replace(a,b)};
 const groups={LEGEND:[150,151,384],LR:[382,383,6,94,149,157,248,448,637,658,706,887,1006],SSR:[59,68,80,82,123,128,195,196,197,214,242,334,454,478,479,701,745,10152,778,936,937,959,1000],SR:[25,57,93,132,133,156,183,185,192,200,203,215,246,335,417,447,453,704,744,999,147],R:[4,52,58,88,100,172,194,296,331,333,418,669]};
 const limits={R:[60,71],SR:[72,83],SSR:[84,91],LR:[92,97],LEGEND:[98,100]};
 const bp=root+"battle/balance-v338.mjs",rp=root+"battle/roster-v316.js";
 let balance=read(bp),roster=read(rp);const raw=balance.match(/Object\.freeze\((\{[^\n]+\})\)/)[1],profiles=JSON.parse(raw);
 const ids=Object.values(groups).flat();if(ids.length!==72||new Set(ids).size!==72||Object.keys(profiles).length!==72||ids.some(id=>!profiles[id]))throw Error("Roster coverage");
 const g=1+.026*49,d=1+.017*49,pc=p=>p[0]*g+(p[1]+p[4])*8*g+(p[3]+p[5])*95*d+p[2]*.65;
 const powers={},rankBy={};
 for(const [rank,list] of Object.entries(groups)){
  const sorted=list.slice().sort((a,b)=>pc(profiles[a])-pc(profiles[b])||a-b);
  if(rank==="LEGEND")sorted.splice(0,3,151,150,384);
  const [lo,hi]=limits[rank];
  sorted.forEach((id,i)=>{const p=profiles[id],power=Math.round(lo+(hi-lo)*i/Math.max(1,sorted.length-1)),factor=(power*24-p[2]*.65)/(pc(p)-p[2]*.65);for(const j of [0,1,3,4,5])p[j]=Math.round(p[j]*factor*1000)/1000;p[7]=rank;powers[id]=power;rankBy[id]=rank;});
 }
 balance=patch(balance,raw,JSON.stringify(profiles));write(bp,balance);
 const sandbox={};vm.runInNewContext(roster,sandbox);const old=sandbox.ArenaRoster316.models;
 const models=old.map(m=>({...m,rank:rankBy[m.id],power:powers[m.id]}));
 roster=roster.replace(/const models=Object\.freeze\(\[[\s\S]*?\n \]\);/,"const models=Object.freeze("+JSON.stringify(models)+".map(Object.freeze));");
 roster=patch(roster,"const ranks=['R','SR','SSR','LEGEND'],base={R:60,SR:30,SSR:9,LEGEND:1};","const ranks=['R','SR','SSR','LR','LEGEND'],base={R:58,SR:28,SSR:10,LR:3,LEGEND:1};");
 roster=patch(roster,"const o={R:0,SR:0,SSR:0,LEGEND:0}","const o={R:0,SR:0,SSR:0,LR:0,LEGEND:0}");
 roster=patch(roster,"p<.01?'LEGEND':p<.1?'SSR':p<.4?'SR':'R'","p<.01?'LEGEND':p<.04?'LR':p<.14?'SSR':p<.42?'SR':'R'");
 write(rp,roster);
 const energySrc=read(root+"story/adventure-energy-v63.mjs").replaceAll("export ","");
 const energy="(function(g){'use strict';\n"+energySrc+`
 const ARENA_MAX=5,ARENA_MS=3600000;
 const arenaKey=id=>'arena.combat67.v1:'+id;
 function arenaState(raw,now){if(!valid(now))throw Error('Relógio inválido');if(!raw||!Number.isInteger(raw.energy)||raw.energy<0||raw.energy>ARENA_MAX||!valid(raw.anchor))return {energy:ARENA_MAX,anchor:now};const t=Math.max(now,raw.anchor),n=Math.min(ARENA_MAX,raw.energy+Math.floor((t-raw.anchor)/ARENA_MS));return {energy:n,anchor:n===ARENA_MAX?t:raw.anchor+(n-raw.energy)*ARENA_MS}}
 function readAdventure(storage,now,progress){try{const s=energyState(JSON.parse(storage.getItem('arena.adventure63.v1')||'null'),now,progress);return {energy:s.energy,max:MAX_ENERGY,next:nextEnergyMs(s,now)}}catch{return null}}
 function readArena(storage,id,now){try{const s=arenaState(JSON.parse(storage.getItem(arenaKey(id))||'null'),now);return {energy:s.energy,max:ARENA_MAX,next:s.energy===ARENA_MAX?0:Math.max(0,s.anchor+ARENA_MS-now)}}catch{return null}}
 function spendArena(storage,id,now){try{const key=arenaKey(id),s=arenaState(JSON.parse(storage.getItem(key)||'null'),now);if(!s.energy)return false;storage.setItem(key,JSON.stringify({...s,energy:s.energy-1}));return true}catch{return false}}
 g.ArenaEnergy67=Object.freeze({readAdventure,readArena,spendArena,arenaState,ARENA_MAX,ARENA_MS});
 })(globalThis);`;
 write(root+"battle/energy-v67.js",energy+"\n");
 let h=read(root+"game.html");
 const start=h.indexOf("(function(g){const profiles=",h.indexOf("/* arena-power-329 */")),end=h.indexOf("g.ArenaBalance329=Object.freeze(profiles)})(globalThis);",start);
 if(start<0||end<0)throw Error("Inline balance anchor");
 h=h.slice(0,start)+energy+";globalThis.ArenaBalance329=Object.freeze("+JSON.stringify(profiles)+");"+h.slice(end+"g.ArenaBalance329=Object.freeze(profiles)})(globalThis);".length);
 h=patch(h,"battle/roster-v316.js?v=660000","battle/roster-v316.js?v=670000");
 h=patch(h,"colors={R:'#64bc94',SR:'#75baff',SSR:'#c4a0ff',LEGEND:'#f9d38c'},fragmentValue={R:1,SR:2,SSR:5,LEGEND:10}","colors={R:'#64bc94',SR:'#75baff',SSR:'#c4a0ff',LR:'#ff8aaf',LEGEND:'#f9d38c'},fragmentValue={R:1,SR:2,SSR:5,LR:8,LEGEND:10}");
 h=patch(h,"ids.has(v.id)&&ranks.includes(v.rank)","ids.has(v.id)&&(ranks.includes(v.rank)||v.rank==='LR')");
 h=patch(h,"map(v=>({id:v.id,rank:v.rank,shiny:!!v.shiny","map(v=>({id:v.id,rank:rank(v.id),shiny:!!v.shiny");
 h=h.replaceAll("['LEGEND','SSR','SR','R'].map","['LEGEND','LR','SSR','SR','R'].map");
 h=patch(h,"SSR:'Ultra Ball',LEGEND:'Master Ball'","SSR:'Ultra Ball',LR:'Elite Ball',LEGEND:'Master Ball'");
 h=patch(h,"const n=['R','SR','SSR','LEGEND'].indexOf(R316.byId(d.id)?.rank);return n<0?4:n","const n=R316.ranks.indexOf(R316.byId(d.id)?.rank);return n<0?5:n");
 h=patch(h,"rank:[0,0,1,1,2,2,3][division]","rank:[0,0,1,1,2,3,4][division]");
 h=patch(h,"<option>SSR</option><option>LEGEND</option>","<option>SSR</option><option>LR</option><option>LEGEND</option>");
 h=h.replace(/<optgroup label="Rank de combate">[\s\S]*?<\/optgroup>/,"");
 h=patch(h,"function arenaRank330(d){const p=arenaBasePC329(d);return p>=2360?'S+':p>=2000?'S':p>=1800?'A':p>=1600?'B':p>=1400?'C':'D'}","function arenaRank330(d){return R316.byId(d.id)?.power??0}");
 h=patch(h," · ${arenaRank330(p)}"," · Força ${arenaRank330(p)}");
 h=patch(h," · Rank ${arenaRank330(d)}"," · Força ${arenaRank330(d)}");
 h=patch(h,"esc(rarity(d))+' · '+esc(arenaRank330(d))","esc(rarity(d))+' · Força '+esc(arenaRank330(d))");
 h=patch(h,"SSR:'#c8a9ff',LEGEND:'#f5cd7c'","SSR:'#c8a9ff',LR:'#ff8aaf',LEGEND:'#f5cd7c'");
 h=patch(h,"['N','C','UC','R','SR','SSR','UR','LEGEND','MYTHIC']","['R','SR','SSR','LR','LEGEND']");
 h=patch(h,"SSR:[3400,.36],LEGEND:[310,.85]","SSR:[3400,.36],LR:[1900,.55],LEGEND:[310,.85]");
 h=patch(h,"SSR:'#d7a2ff',LEGEND:'#ffd567'","SSR:'#d7a2ff',LR:'#ff8aaf',LEGEND:'#ffd567'");
 h=patch(h,"v.rank==='SSR'?980:0","v.rank==='LR'?1250:v.rank==='SSR'?980:0");
 h=patch(h,"if(!initFighterMatch(d))return;battleParty=","if(!initFighterMatch(d))return;if(['ranked339','survival'].includes(mode)&&!globalThis.ArenaEnergy67.spendArena(localStorage,arenaProfileId52,Date.now())){showSaveWarning('Energia Arena insuficiente ou gravação indisponível. Recuperas 1 ponto por hora.');return}battleParty=");
 h=patch(h,"options:options(),xp:D.DAILY_XP,balls:D.DAILY_BALLS","options:options(),xp:D.DAILY_XP,balls:D.DAILY_BALLS,energy:globalThis.ArenaEnergy67.readArena(localStorage,arenaProfileId52,Date.now())?.energy??0");
 h=patch(h,"round={token,day:v.day,id};","if(!globalThis.ArenaEnergy67.spendArena(localStorage,arenaProfileId52,Date.now()))return {ok:false,error:'Energia Arena insuficiente. Recuperas 1 ponto por hora.'};round={token,day:v.day,id};");
 h=patch(h,"const host=document.createElement('arena-lobby');","const host=document.createElement('arena-lobby');");
 h=patch(h,"grid-template-rows:46px minmax(0,1fr) 58px;gap:10px","grid-template-rows:46px 46px minmax(0,1fr) 58px;gap:8px");
 h=patch(h,":host{grid-template-rows:44px 1fr 48px;gap:6px",":host{grid-template-rows:44px 38px 1fr 48px;gap:5px");
 h=patch(h,":host{gap:5px;grid-template-rows:44px 1fr 49px}",":host{gap:5px;grid-template-rows:44px 42px 1fr 49px}");
 const css=`
 .energy67{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;min-height:0}
 .energy67 article{--fill:#62e1ca;display:grid;grid-template-rows:auto 5px auto;gap:3px;padding:4px 8px;border:1px solid #86ddda40;border-radius:12px;background:linear-gradient(125deg,#203f55,#122338);min-width:0}
 .energy67 article:last-child{--fill:#f4c368;border-color:#e8c27845}
 .energy67 label{display:flex;justify-content:space-between;gap:3px;font-size:10px;font-weight:800;white-space:nowrap;color:#e3f6fa}
 .energy67 label b{color:var(--fill);font-variant-numeric:tabular-nums}
 .energy67 .track{border-radius:8px;overflow:hidden;background:#050f1e;box-shadow:inset 0 1px 3px #0007}
 .energy67 .track i{display:block;height:100%;width:0%;border-radius:8px;background:linear-gradient(90deg,color-mix(in srgb,var(--fill) 65%,#102139),var(--fill));transition:width .25s ease}
 .energy67 small{font-size:9px;color:#b9ccdb;white-space:nowrap;letter-spacing:0;font-variant-numeric:tabular-nums}
 @media(max-height:680px){.energy67 article{padding:3px 6px;gap:2px}.energy67 label{font-size:10px}.energy67 small{font-size:9px}}
 @media(prefers-reduced-motion:reduce){.energy67 .track i{transition:none}}
 `;
 h=patch(h,"</style>\n <header>${item('profile','Perfil','gym')}",css+"</style>\n <header>${item('profile','Perfil','gym')}");
 const bar='<div class="energy67" aria-label="Energia disponível"><article id="adventureEnergy67"><label>AVENTURA <b>— / 6</b></label><div class="track" role="progressbar" aria-label="Energia de aventura" aria-valuemin="0" aria-valuemax="6"><i></i></div><small>A carregar…</small></article><article id="arenaEnergy67"><label>ARENA <b>— / 5</b></label><div class="track" role="progressbar" aria-label="Energia de Arena" aria-valuemin="0" aria-valuemax="5"><i></i></div><small>A carregar…</small></article></div>';
 h=patch(h,"${item('arenaZipUpdate','Atualizar','arrow')}</header>\n <main>","${item('arenaZipUpdate','Atualizar','arrow')}</header>\n "+bar+"\n <main>");
 h=patch(h,"const q=s=>shadow.querySelector(s),art=q('img');",`const q=s=>shadow.querySelector(s),art=q('img');
 function refreshEnergy67(){const now=Date.now(),E=globalThis.ArenaEnergy67;for(const [id,v] of [['adventureEnergy67',E.readAdventure(localStorage,now,save.story460?.next||0)],['arenaEnergy67',E.readArena(localStorage,arenaProfileId52,now)]]){const n=q('#'+id);if(!v){n.querySelector('small').textContent='Gravação indisponível';continue}n.querySelector('b').textContent=v.energy+' / '+v.max;n.querySelector('.track').setAttribute('aria-valuenow',v.energy);n.querySelector('i').style.width=100*v.energy/v.max+'%';const sec=Math.ceil(v.next/1000);n.querySelector('small').textContent=v.next?' +1 em '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'):'Energia completa'}}
 refreshEnergy67();setInterval(()=>{if(!document.hidden&&state==='menu')refreshEnergy67()},1000);
 window.addEventListener('focus',refreshEnergy67);`);
 h=patch(h,"function draw(){\n  const id=activeParty316()","function draw(){\n  refreshEnergy67();const id=activeParty316()");
 h=h.replace("</body></html>",`<style id="rarity67">#app #overlay #modal.summonMenu281 .odds281{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:3px!important}#app #overlay #modal.summonMenu281 .odds281>div{grid-template-columns:1fr!important;justify-items:center;gap:2px!important;padding:4px 1px!important}#app #overlay #modal.summonMenu281 .odds281 em{font-size:8px!important}.ball281LR{background:linear-gradient(135deg,#d64087 0 43%,#2b1539 43% 56%,#fdf0ff 56%)!important}</style></body></html>`);
 write(root+"game.html",h);
 let sw=read(root+"sw.js");write(root+"sw.js",patch(sw,"battle/roster-v316.js?v=660000","battle/roster-v316.js?v=670000"));
 let daily=read(root+"daily/index.html");daily=patch(daily,"r.claimed||!r.options.length","r.claimed||!r.options.length||!r.energy");daily=patch(daily,"if(r.claimed)status('Desafio concluído. Regressa amanhã.')","if(r.claimed)status('Desafio concluído. Regressa amanhã.');else if(!r.energy)status('Energia Arena esgotada. Recuperas 1 ponto por hora.')");daily=patch(daily,"status('Desafio indisponível.');return","status(r?.error||'Desafio indisponível.');return");write(root+"daily/index.html",daily);
 let oldTest=read("qa/arena-source-tests/battle/roster-v316.test.mjs");write("qa/arena-source-tests/battle/roster-v316.test.mjs",patch(oldTest,"{R:60,SR:30,SSR:9,LEGEND:1}","{R:58,SR:28,SSR:10,LR:3,LEGEND:1}"));
 let menu=read("qa/arena-menu-v281-smoke.mjs");menu=patch(menu,"globalThis.ArenaRoster316.byId(248).rank),'SSR'","globalThis.ArenaRoster316.byId(248).rank),'LR'");
 menu=patch(menu,"await p.locator('#rewardClose28').click();","await p.locator('#rewardClose28').click();\n  for(const [id,max] of [['adventureEnergy67',6],['arenaEnergy67',5]]){const el=p.locator('arena-lobby #'+id);await el.waitFor();assert.equal(await el.locator('b').innerText(),max+' / '+max);const r=await el.boundingBox();assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,'Energy HUD '+id)}\n  await p.screenshot({path:out+'/energy-'+width+'.png'});");
 write("qa/arena-menu-v281-smoke.mjs",menu);
 console.log("Integrated 67: "+JSON.stringify(Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.length]))));
})();
