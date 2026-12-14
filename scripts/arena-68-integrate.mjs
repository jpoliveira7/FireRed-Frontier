import {readFileSync,writeFileSync} from 'node:fs';
import vm from 'node:vm';
(function integrate(){
const root='pokemon-arena/',read=p=>readFileSync(p,'utf8'),write=(p,s)=>writeFileSync(p,s);
const patch=(s,a,b)=>{if(!s.includes(a))throw Error('Missing anchor '+a.slice(0,160));return s.replace(a,b)};
const groups={LEGEND:[150,151,384],LR:[382,383],SSR:[6,59,68,80,82,94,149,157,196,197,248,448,637,658,706,778,887,936,937,959,1000,1006,10152],SR:[25,57,93,123,128,132,156,183,185,192,195,200,203,214,215,242,246,334,335,447,454,478,479,701,744,745],R:[4,52,58,88,100,133,147,172,194,296,331,333,417,418,453,669,704,999]};
const primordial=[384,382,383,6,59,80,149,157,248,637,658,706,1000,123,128,156,183,185,192,195,214,246,334,701,744,745,4,58,147,194,331,333,418,669,704];
const all=Object.values(groups).flat(),pSet=new Set(primordial),mystic=all.filter(id=>!pSet.has(id));
if(all.length!==72||new Set(all).size!==72||pSet.size!==primordial.length||primordial.some(id=>!all.includes(id)))throw Error('Pool coverage');
const bp=root+'battle/balance-v338.mjs',rp=root+'battle/roster-v316.js';let b=read(bp),r=read(rp);
const raw=b.match(/Object\.freeze\((\{[^\n]+\})\)/)[1],profiles=JSON.parse(raw),ctx={};vm.runInNewContext(r,ctx);
const prior=ctx.ArenaRoster316.models;
if(prior.length!==72||prior.some(m=>!all.includes(m.id)||!profiles[m.id]))throw Error('Missing model');
const growth=1+.026*49,guard=1+.017*49,pc=p=>p[0]*growth+(p[1]+p[4])*8*growth+(p[3]+p[5])*95*guard+p[2]*.65;
const bands={R:[60,73],SR:[74,87],SSR:[88,96],LR:[98,98],LEGEND:[99,100]},rankBy={},powers={};
for(const [rank,ids] of Object.entries(groups)){
 const order=ids.slice().sort((a,b)=>pc(profiles[a])-pc(profiles[b])||a-b);
 order.forEach((id,i)=>{const [lo,hi]=bands[rank],power=rank==='LEGEND'?(id===151?99:100):Math.round(lo+(hi-lo)*i/Math.max(1,order.length-1)),p=profiles[id],factor=(power*24-p[2]*.65)/(pc(p)-p[2]*.65);for(const j of [0,1,3,4,5])p[j]=Math.round(p[j]*factor*1000)/1000;p[7]=rank;rankBy[id]=rank;powers[id]=power});
}
write(bp,patch(b,raw,JSON.stringify(profiles)));
const configs=[{id:'primordial',name:'Ascensão Primordial',short:'Primordial',sub:'Céu · Terra · Oceano',featured:[384,383,382],tint:'#a7eaa1',deep:'#12382f',ids:primordial},{id:'mystic',name:'Origem Mística',short:'Mística',sub:'Gene · Aura · Psíquico',featured:[150,151,448],tint:'#cbb5ff',deep:'#34254f',ids:mystic}];
const models=prior.map(m=>({...m,rank:rankBy[m.id],power:powers[m.id]}));
r=patch(r,r.match(/const models=Object\.freeze\(\[[^\n]+\]\.map\(Object\.freeze\)\);/)[0],'const models=Object.freeze('+JSON.stringify(models)+'.map(Object.freeze));');
const start=r.indexOf(' const ranks='),end=r.indexOf(' const permits=',start);
if(start<0||end<0)throw Error('Roster methods');
r=r.slice(0,start)+` const ranks=['R','SR','SSR','LR','LEGEND'],base={R:55,SR:30,SSR:12,LR:2,LEGEND:1};
 const banners=Object.freeze(${JSON.stringify(configs)}.map(b=>Object.freeze({...b,ids:Object.freeze(b.ids),featured:Object.freeze(b.featured)})));
 const bannerPool=(banner)=>{if(banner===undefined||banner===null)return models;const b=banners.find(x=>x.id===banner);if(!b)throw Error('Banner inválido');return models.filter(m=>b.ids.includes(m.id))};
 const activeRanks=(banner)=>ranks.filter(r=>bannerPool(banner).some(m=>m.rank===r));
 function rankFor(request,guaranteed=false,banner){const available=activeRanks(banner),i=ranks.indexOf(request);if(available.includes(request))return request;return guaranteed?(available.find(r=>ranks.indexOf(r)>=i)||available.at(-1)):(available.filter(r=>ranks.indexOf(r)<=i).at(-1)||available[0]);}
 function odds(banner){const o={R:0,SR:0,SSR:0,LR:0,LEGEND:0};for(const r of ranks)o[rankFor(r,false,banner)]+=base[r];return o;}
 function draw({banner,count,pity=0,random=Math.random}){if(![1,10].includes(count))throw Error('Quantidade inválida');const modelsInBanner=bannerPool(banner),rates=odds(banner);let streak=Math.max(0,Math.min(99,Math.floor(pity)||0)),result=[];for(let i=0;i<count;i++){const p=random()*100;let sum=0;let r=streak>=99?rankFor('LEGEND',true,banner):[...ranks].reverse().find(rank=>{sum+=rates[rank];return p<sum})||'R';if(count===10&&i===9&&result.every(v=>v.rank==='R')&&r==='R')r=rankFor('SR',true,banner);const pool=modelsInBanner.filter(m=>m.rank===r),m=pool[Math.min(pool.length-1,Math.max(0,Math.floor(random()*pool.length)))];result.push({id:m.id,rank:r,shiny:m.shiny});streak=r==='LEGEND'?0:Math.min(99,streak+1);}return {result,pity:streak};}
`+r.slice(end);
r=patch(r,'rankFor,odds,draw,permits','rankFor,odds,draw,permits,banners,bannerPool');write(rp,r);
let h=read(root+'game.html');const old=h.match(/globalThis\.ArenaBalance329=Object\.freeze\((\{[^;]+\})\)/)[1];h=patch(h,old,JSON.stringify(profiles));
h=patch(h,h.match(/const activeBanners316=\[\{[^\n]+?\}\];/)[0],'const activeBanners316=R316.banners;');
h=patch(h,"let summonBanner22='ascension'","let summonBanner22='primordial'");
h=patch(h,'R316.draw({count,pity:p.pity,random:rng})','R316.draw({banner:summonBanner22,count,pity:p.pity,random:rng})');
h=patch(h,"const list=activeRoster316(),idx=activeBanners316.indexOf(cfg),main=","const list=activeRoster316().filter(d=>cfg.ids.includes(d.id)),main=");
h=patch(h,"R316.odds()[rank]","R316.odds(cfg.id)[rank]");
h=patch(h,"R316.odds()[r]","R316.odds(cfg.id)[r]");
h=patch(h,"As taxas de raridades sem modelos passam para a categoria inferior disponível.","Na Origem Mística, não existem LR: os 2% são adicionados à taxa SSR. Cada espécie dentro da sua raridade tem a mesma probabilidade.");
h=patch(h,"<small>PORTAL DE KANTO</small>","<small>PORTAIS DE INVOCAÇÃO</small>");
h=patch(h,"<b>Garantia LEGEND</b>","<b>Garantia LEGEND · partilhada</b>");
const hs=h.indexOf('function summonHero281(cfg)'),he=h.indexOf('function showSummons()',hs);
h=h.slice(0,hs)+`function summonHero281(cfg,selected){
 const art=cfg.featured.map((id,i)=>'<figure class="posterMon68 mon'+i+'">'+art281(id)+'<figcaption style="--rank:'+Summoning22.colors[R316.byId(id).rank]+'">'+R316.byId(id).rank+'</figcaption></figure>').join('');
 return '<button type="button" class="portalHero422 poster68 '+cfg.id+'" data-banner22="'+cfg.id+'" aria-pressed="'+selected+'" aria-label="Selecionar '+cfg.name+'" style="--portal:'+cfg.tint+';--deep:'+cfg.deep+'"><span class="posterAtmos68" aria-hidden="true"></span><span class="posterIndex68">'+(cfg.id==='primordial'?'01 / TRIO DO CLIMA':'02 / A ORIGEM')+'</span><span class="posterChosen68">'+(selected?'SELECIONADO':'SELECIONAR')+'</span><span class="posterCast68">'+art+'</span><span class="posterCopy68"><strong>'+cfg.name+'</strong><small>'+cfg.featured.map(id=>byId(id)?.n).join(' · ')+'</small></span></button>';
}
`+h.slice(he);
const ts=h.indexOf(" const tabs='<nav class=\"bannerNav281\""),te=h.indexOf('\n const odds=',ts);
if(ts<0||te<0)throw Error('Tabs');
h=h.slice(0,ts)+` const tabs='<div class="bannerGallery68" aria-label="Escolher banner">'+activeBanners316.map(b=>summonHero281(b,b.id===cfg.id)).join('')+'</div>';`+h.slice(te);
const oldPortal='<div class="r422Portal"><div class="r422PortalWrap">'+ "'+summonHero281(cfg)+'"+'<button class="prev281" id="prevBanner281" aria-label="Banner anterior">‹</button><button class="next281" id="nextBanner281" aria-label="Banner seguinte">›</button></div>'+ "'+tabs+'"+'</div>';
h=patch(h,oldPortal,'<div class="r422Portal galleryWrap68">'+ "'+tabs+'"+'</div>');
const navStart=h.indexOf(" $('prevBanner281').onclick=",h.indexOf('function showSummons()')),navEnd=h.indexOf(" $('catalog281').onclick=",navStart);
if(navStart<0||navEnd<0)throw Error('Old navigation');h=h.slice(0,navStart)+h.slice(navEnd);
h=patch(h,"<div class=\"r422PortalData\">'+free+guarantee+odds","<div class=\"r422PortalData\"><div class=\"selected68\">BANNER ATIVO <b>'+cfg.name+'</b></div>'+free+guarantee+odds");
h=patch(h,"(main?' summonStatic425':'')","(main?' summonStatic425 dualBanners68':'')");
h=patch(h,"battle/roster-v316.js?v=670000","battle/roster-v316.js?v=680000");
const css=`
<style id="dualBanners68">
#app #overlay #modal.dualBanners68,#app #overlay #modal.dualBanners68 *{animation:none!important;transition:none!important}
#app #overlay #modal.dualBanners68 .galleryWrap68{display:block!important;min-height:0!important;overflow:hidden!important}
#app #overlay #modal.dualBanners68 .bannerGallery68{display:grid;grid-template-rows:repeat(2,minmax(0,1fr));height:100%;gap:7px;min-height:0}
#app #overlay #modal.dualBanners68 .poster68{display:block!important;position:relative!important;width:100%!important;height:100%!important;min-height:0!important;padding:0!important;text-align:left!important;border:1px solid #73899f!important;border-radius:13px!important;overflow:hidden!important;isolation:isolate;color:#fff;box-shadow:inset 0 0 18px #0005!important;background:#101b2c!important}
#app #overlay #modal.dualBanners68 .poster68[aria-pressed=true]{border:2px solid #f4d08b!important;box-shadow:0 0 0 1px #e6b46733,inset 0 0 16px #f4d08b22!important}
#app #overlay #modal.dualBanners68 .poster68:focus-visible{outline:2px solid #fff;outline-offset:-4px}
#app #overlay #modal.dualBanners68 .posterAtmos68{position:absolute;inset:0;background:radial-gradient(ellipse at 68% 15%,#a7f5c955,transparent 58%),radial-gradient(ellipse at 40% 90%,#ea643999,transparent 42%),radial-gradient(ellipse at 100% 85%,#279fff99,transparent 47%),linear-gradient(140deg,#122337,#154b45 55%,#102139);z-index:-1}
#app #overlay #modal.dualBanners68 .mystic .posterAtmos68{background:radial-gradient(ellipse at 70% 30%,#c09bfa90,transparent 55%),radial-gradient(ellipse at 100% 100%,#4cccf677,transparent 42%),repeating-linear-gradient(130deg,transparent 0 24px,#b0a7ee12 25px 26px),linear-gradient(135deg,#141b37,#402f65 60%,#142b44)}
#app #overlay #modal.dualBanners68 .posterAtmos68:before{content:'';position:absolute;inset:0;background:repeating-radial-gradient(ellipse at 73% 30%,transparent 0 24px,#e6fff81b 25px 26px,transparent 27px 48px);mask-image:linear-gradient(90deg,transparent,#000)}
#app #overlay #modal.dualBanners68 .posterCast68{position:absolute;inset:2% 2% 9% 33%;display:block}
#app #overlay #modal.dualBanners68 .posterMon68{position:absolute;margin:0!important;display:grid;place-items:center;min-height:0}
#app #overlay #modal.dualBanners68 .posterMon68 img{display:block!important;position:static!important;width:100%!important;height:100%!important;max-height:100%!important;object-fit:contain!important;filter:drop-shadow(0 5px 5px #0009)!important}
#app #overlay #modal.dualBanners68 .mon0{width:63%;height:100%;top:0;left:19%;z-index:2}
#app #overlay #modal.dualBanners68 .mon1{width:46%;height:78%;left:0;bottom:0;z-index:1}
#app #overlay #modal.dualBanners68 .mon2{width:46%;height:78%;right:0;bottom:0;z-index:1}
#app #overlay #modal.dualBanners68 .posterMon68 figcaption{position:absolute;bottom:0;color:var(--rank);background:#101627e8;border:1px solid var(--rank);font:800 8px/1 system-ui;padding:3px 4px;border-radius:4px}
#app #overlay #modal.dualBanners68 .mon0 figcaption{bottom:15%;right:4%}
#app #overlay #modal.dualBanners68 .posterIndex68,#app #overlay #modal.dualBanners68 .posterChosen68{position:absolute;top:7px;left:9px;color:#e3ddc9;font:800 8px/1.1 system-ui;letter-spacing:.07em}
#app #overlay #modal.dualBanners68 .posterChosen68{left:auto;right:7px;z-index:5;color:#f9e1a4;background:#0c1628dc;border:1px solid #d5bc8055;border-radius:6px;padding:4px}
#app #overlay #modal.dualBanners68 .posterCopy68{position:absolute;inset:auto 0 0;z-index:4;padding:8px 10px 7px;background:linear-gradient(0deg,#08101bf7 15%,#0b1428b8 72%,transparent);pointer-events:none}
#app #overlay #modal.dualBanners68 .posterCopy68 strong{display:block;color:#ffefc7;font:900 clamp(16px,5.1vw,24px)/1.1 system-ui;text-shadow:0 2px 6px #000}
#app #overlay #modal.dualBanners68 .posterCopy68 small{display:block;font:650 10px/1.2 system-ui;color:#e2e8f4;margin-top:3px}
#app #overlay #modal.dualBanners68 .selected68{display:flex;align-items:center;justify-content:space-between;font:750 9px system-ui;color:#a6bad1;letter-spacing:.06em}
#app #overlay #modal.dualBanners68 .selected68 b{font-size:11px;letter-spacing:0;color:#fce5b2}
#app #overlay #modal.dualBanners68 .r422PortalData{grid-template-rows:repeat(5,auto)!important}
#app #overlay #modal.dualBanners68 .odds281{grid-template-columns:repeat(5,minmax(0,1fr))!important}
#app #overlay #modal.dualBanners68 .odds281>div{grid-template-columns:1fr!important;grid-template-rows:auto auto!important;gap:2px!important}
#app #overlay #modal.dualBanners68 .odds281 .ball281{display:none!important}
#app #overlay #modal.dualBanners68 .links281{grid-template-columns:repeat(2,minmax(0,1fr))!important}
@media(max-height:720px){#app #overlay #modal.dualBanners68 .posterCopy68 strong{font-size:17px!important}#app #overlay #modal.dualBanners68 .posterCopy68 small{font-size:9px!important}#app #overlay #modal.dualBanners68 .posterIndex68{font-size:7px!important}#app #overlay #modal.dualBanners68 .posterCopy68{padding:5px 9px!important}}
</style>`;
h=patch(h,'</body></html>',css+'</body></html>');write(root+'game.html',h);
write(root+'sw.js',patch(read(root+'sw.js'),'battle/roster-v316.js?v=670000','battle/roster-v316.js?v=680000'));
const legacy='qa/arena-source-tests/battle/roster-v316.test.mjs';write(legacy,patch(read(legacy),'{R:58,SR:28,SSR:10,LR:3,LEGEND:1}','{R:55,SR:30,SSR:12,LR:2,LEGEND:1}'));
const priorQA='qa/arena-67-energy-rarity.test.mjs';let q=read(priorQA);q=patch(q,'{R:58,SR:28,SSR:10,LR:3,LEGEND:1}','{R:55,SR:30,SSR:12,LR:2,LEGEND:1}');q=patch(q,'{R:[60,71],SR:[72,83],SSR:[84,91],LR:[92,97],LEGEND:[98,100]}','{R:[60,73],SR:[74,87],SSR:[88,96],LR:[97,98],LEGEND:[99,100]}');write(priorQA,q);
const menu='qa/arena-menu-v281-smoke.mjs';let m=read(menu),a=m.indexOf('  for(let i=0;i<1;i++){'),z=m.indexOf("  await p.locator('#summonClose22').click();",a);if(a<0||z<0)throw Error('Menu test anchors');
m=m.slice(0,a)+`  const catalogIds=[];
  for(const id of ['primordial','mystic']){
   const banner=p.locator('[data-banner22="'+id+'"]');await banner.click();
   assert.equal(await banner.getAttribute('aria-pressed'),'true');
   assert.equal(await p.locator('[data-banner22]').count(),2);
   assert.equal(await banner.locator('img').count(),3);
   const name=await banner.locator('strong').innerText();
   const layout=await p.evaluate(()=>{const m=document.querySelector('.summonMenu281').getBoundingClientRect(),f=document.querySelector('.foot281').getBoundingClientRect(),b=document.querySelector('.body281').getBoundingClientRect();return [...document.querySelectorAll('.poster68')].every(el=>{const r=el.getBoundingClientRect();return r.width>=250&&r.height>=70&&r.top>=b.top-1&&r.bottom<=f.top+1&&getComputedStyle(el).animationName==='none'})&&f.bottom<=m.bottom+1&&document.documentElement.scrollWidth<=innerWidth+1;});
   assert.ok(layout,'Both static posters and footer must fit '+width+' '+id);
   assert.equal(await p.locator('.selected68 b').innerText(),name);
   assert.deepEqual(await p.locator('.odds281 b').allTextContents(),id==='primordial'?['1%','2%','12%','30%','55%']:['1%','0%','14%','30%','55%']);
   await p.screenshot({path:out+'/summon-'+width+'-'+id+'.png'});
   await p.locator('#catalog281').click();
   const got=(await p.locator('.dex281 article img').evaluateAll(imgs=>imgs.map(im=>Number(im.dataset.sprite)))).sort((a,b)=>a-b);
   const expected=await p.evaluate(id=>globalThis.ArenaRoster316.bannerPool(id).map(v=>v.id).sort((a,b)=>a-b),id);assert.deepEqual(got,expected);catalogIds.push(...got);
   await p.locator('#backBanner281').click();
   assert.equal(await p.locator('[data-banner22="'+id+'"]').getAttribute('aria-pressed'),'true');
  }
  assert.deepEqual(catalogIds.sort((a,b)=>a-b),expectedRoster);
`+m.slice(z);write(menu,m);
console.log('Integrated 68.0.0',JSON.stringify({ranks:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.length])),banners:configs.map(x=>[x.id,x.ids.length])}));
})();
