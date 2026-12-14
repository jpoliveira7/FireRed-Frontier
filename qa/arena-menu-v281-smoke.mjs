import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {webkit} from '../.arena-qa/node_modules/playwright/index.mjs';
const root=resolve('pokemon-arena'),origin='https://pokemon-arena-legends.onrender.com',out='arena-menu-smoke';
const expectedRoster=[4,6,25,52,57,58,59,68,80,82,88,93,94,100,123,128,132,133,147,149,150,151,156,157,172,183,185,192,194,195,196,197,200,203,214,215,242,246,248,296,331,333,334,335,382,383,384,417,418,447,448,453,454,478,479,637,658,669,701,704,706,744,745,778,887,936,937,959,999,1000,1006,10152];
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp4':'video/mp4'};
await mkdir(out,{recursive:true});
const browser=await webkit.launch({headless:true});
try{
 for(const [width,height] of [[393,852],[375,667]]){
  const c=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:true,serviceWorkers:'block'});
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('crash',()=>console.error('WebKit page crashed at '+width+'x'+height+'; URL '+p.url()));
  // Local source files; deterministic stand-ins for remote art in offline CI.
  await c.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==origin){
    if(r.request().resourceType()==='image'||/\.(png|webp|gif)$/.test(u.pathname))return r.fulfill({contentType:'image/svg+xml',headers:{'access-control-allow-origin':'*'},body:'<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><circle cx="80" cy="80" r="64" fill="#758abb"/></svg>'});
    return r.abort();
   }
   try{const local=resolve(root,'.'+decodeURIComponent(u.pathname));assert.ok(local.startsWith(root+'/'));await r.fulfill({contentType:types[extname(local)]||'application/octet-stream',body:await readFile(local)})}catch{await r.fulfill({status:404,body:'Not found'})}
  });
  await p.addInitScript(()=>{localStorage.setItem('arena-legends-v1',JSON.stringify({owned:[1,4,7,25,133],xp:{},balls:220,trainerProfile:{name:'QA',createdAt:'2026-01-01'},quality:'low'}))});
  await p.goto(origin+'/game.html?qa=1',{waitUntil:'domcontentloaded'});
  try{await p.locator('#tgSubmit').click({timeout:30000});}catch(e){console.error('Startup errors:',errors);await p.screenshot({path:out+'/startup-failure-'+width+'.png'}).catch(()=>{});throw e;}
  await p.locator('#modal.prizes541 .club541').waitFor();
  assert.equal(await p.locator('.rWeek .rDay').count(),7);
  await p.locator('[data-rewardtab281="pass"]').click();
  for(let page=0;page<10;page++){const levels=await p.locator('.rRoad .rTask > b:first-of-type').allTextContents();assert.deepEqual(levels.map(v=>Number(v.replace('Nv. ',''))),Array.from({length:5},(_,i)=>page*5+i+1));if(page<9)await p.locator('#passNext386').click();}assert.equal(await p.locator('#passNext386').isDisabled(),true);
  await p.locator('[data-rewardtab281="missions"]').click();
  assert.equal(await p.locator('.club541 .rTask').count(),4);
  await p.locator('[data-rewardtab281="daily"]').click();
  await p.screenshot({path:out+'/rewards-'+width+'.png'});
  await p.locator('#rewardClose28').click();
  for(const [id,max] of [['adventureEnergy67',6],['arenaEnergy67',5]]){const el=p.locator('arena-lobby #'+id);await el.waitFor();assert.equal(await el.locator('b').innerText(),max+' / '+max);const r=await el.boundingBox();assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,'Energy HUD '+id)}
  await p.screenshot({path:out+'/energy-'+width+'.png'});
  // 47.4 passport: all five tabs, visible fixed controls, local customization, no overflow.
  await p.locator('arena-lobby button[data-go="profile"]').click();
  await p.locator('#modal.trainer387 .tpBody[data-section="overview"]').waitFor();
  assert.equal(await p.locator('.tpTabs button').count(),5);
  for(const tab of ['goals','awards','history','custom','overview']){
   await p.locator('.tpTabs [data-te-tab="'+tab+'"]').click();
   await p.locator('.tpBody[data-section="'+tab+'"]').waitFor();
   const fit=await p.evaluate(()=>{const m=document.querySelector('#modal.trainer387'),b=m.querySelector('.tpBody'),f=m.querySelector('.tpFooter'),n=m.querySelector('.tpTabs');const r=m.getBoundingClientRect();return b.scrollWidth<=b.clientWidth+1&&f.getBoundingClientRect().bottom<=r.bottom+1&&n.getBoundingClientRect().top>=r.top-1&&b.clientHeight>0});
   assert.ok(fit,'Passport layout '+tab+' '+width);
   const staticFrame=await p.evaluate(()=>{const m=document.querySelector('#modal.trainer387'),b=m.querySelector('.tpBody'),h=m.querySelector('.tpHead'),n=m.querySelector('.tpTabs'),f=m.querySelector('.tpFooter'),o=document.querySelector('#overlay');const pos=()=>[m,h,n,f].map(el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height]});const first=pos();b.scrollTop=b.scrollHeight;const after=pos(),fixed=first.every((rect,i)=>rect.every((v,j)=>Math.abs(v-after[i][j])<=0.5));b.scrollTop=0;const mr=m.getBoundingClientRect(),or=o.getBoundingClientRect();return {fixed,modalOverflow:getComputedStyle(m).overflowY==='hidden',bodyScroll:getComputedStyle(b).overflowY==='auto',fullHeight:Math.abs(mr.height-or.height)<=1&&Math.abs(mr.top-or.top)<=1,staticMotion:[m,...m.querySelectorAll('*')].every(el=>getComputedStyle(el).animationName==='none'&&getComputedStyle(el).transitionDuration.split(',').every(t=>parseFloat(t)===0))};});
   assert.ok(Object.values(staticFrame).every(Boolean),'Static passport frame '+tab+' '+width+': '+JSON.stringify(staticFrame));

   await p.screenshot({path:out+'/passport-'+tab+'-'+width+'.png'});
   if(tab==='history'){await p.locator('[data-te-filter="training"]').click();assert.equal(await p.locator('[data-te-filter="training"]').getAttribute('aria-pressed'),'true');}
   if(tab==='custom'){await p.locator('#tpName').fill('QA Arena');await p.locator('#tpNameForm button[type=submit]').click();await p.locator('#tpNameError').waitFor();assert.equal(await p.locator('#tpName').inputValue(),'QA Arena');}
  }
  await p.locator('#teClose').click();

  // Current lobby has a shadow-DOM header; legacy EXP is still synchronized, not displayed there.
  await p.locator('arena-lobby #money').waitFor();
  await p.waitForFunction(()=>/^\d+ Yenes$/.test(document.querySelector('#balance')?.textContent||'')&&/^\d+ EXP$/.test(document.querySelector('#expWallet381')?.textContent||''));
  const wallet=await p.evaluate(()=>{const root=document.querySelector('arena-lobby').shadowRoot,h=root.querySelector('header').getBoundingClientRect(),m=root.querySelector('#money'),w=m.getBoundingClientRect(),amount=Number(m.textContent.replace(/[^0-9]/g,'')),expected=Number(document.querySelector('#balance').textContent.split(' ')[0]);return {left:w.left>=h.left-1,right:w.right<=h.right+1,visible:w.width>0&&w.height>0,bottom:w.bottom<=h.bottom+1,top:w.top>=h.top-1,amount:amount===expected};});
  assert.ok(Object.values(wallet).every(Boolean),JSON.stringify(wallet));
  await p.locator('arena-lobby button[data-go="settingsBtn"]').click();
  for(const id of ['tyranitar','pachirisu','stadium','charizard','mewtwo'])assert.equal(await p.locator('[id^="'+id+'File"],[id^="'+id+'Choose"],[id^="'+id+'Restore"],[id^="'+id+'Status"]').count(),0);
  assert.equal(await p.locator('#saveSettings').isEnabled(),true);
  await p.locator('#settingsBack').click();

  await p.locator('arena-lobby button[data-go="summonEntry22"]').click();
  await p.locator('.summonMenu281').waitFor();
  const bannerLegends=[['mewtwo',150],['mew',151],['rayquaza',384]];
  assert.deepEqual(await p.locator('[data-banner22]').evaluateAll(bs=>bs.map(b=>b.dataset.banner22)),bannerLegends.map(([id])=>id));
  const sharedPity=await p.locator('.pity281 strong').innerText();
  const exclusive={150:[150,80,82,88,93,94,196,197,200,203,479,887,937,778,1000,100],151:[151,669,185,172,192,242,331,333,133,132,183,25,418,637,195,959],384:[384,149,334,147,382,383,706,704,246,248,6,194,658,157,4,744]};
  const shared=expectedRoster.filter(id=>!Object.values(exclusive).flat().includes(id));
  assert.equal(shared.length,24);
  for(let i=0;i<bannerLegends.length;i++){
   const [bannerId,legendId]=bannerLegends[i];
   await p.locator('[data-banner22="'+bannerId+'"]').click();
   assert.equal(await p.locator('[data-banner22="'+bannerId+'"]').getAttribute('aria-pressed'),'true');
   assert.equal(await p.locator('.pity281 strong').innerText(),sharedPity);
   const expectedBanner=[...shared,...exclusive[legendId]].sort((a,b)=>a-b);
   assert.equal(expectedBanner.length,40);
   assert.equal(await p.locator('.portalScene68').count(),1);
   assert.equal(await p.locator('.portalExclusive68').innerText(),'16 exclusivos');
   assert.match(await p.locator('#catalog281').innerText(),/40 Pokémon/);
   const draws=await p.evaluate(id=>{const r=globalThis.ArenaRoster316;return [r.draw({count:1,pity:99,random:()=>0.99,legendId:id}),r.draw({count:1,pity:0,random:()=>0,legendId:id}),r.odds()]},legendId);
   for(const draw of draws.slice(0,2)){assert.deepEqual(draw.result.map(v=>[v.id,v.rank]),[[legendId,'LEGEND']]);assert.equal(draw.pity,0)}
   assert.deepEqual(draws[2],{R:58,SR:28,SSR:10,LR:3,LEGEND:1});
   const banner=p.locator('.portalHero422');
   const layout=await p.evaluate(()=>{const b=document.querySelector('.portalHero422').getBoundingClientRect(),m=document.querySelector('.summonMenu281').getBoundingClientRect(),f=document.querySelector('.foot281').getBoundingClientRect();return {w:b.width,h:b.height,top:b.top,bottom:f.bottom,modalBottom:m.bottom,scroll:document.documentElement.scrollWidth,inner:innerWidth,footer:f.top}});
   assert.ok(layout.h>0&&layout.w>=250&&layout.bottom<=layout.modalBottom+1&&layout.scroll<=layout.inner+1,JSON.stringify(layout));
   assert.equal(await banner.locator('.portalArt422 img').count(),1);
   assert.equal(await banner.locator('.portalCameo68 img').count(),2);
   const name=await banner.locator('h2').innerText();
   await p.screenshot({path:out+'/summon-'+width+'-'+i+'.png'});
   await p.locator('#catalog281').click();
   // Check the authoritative current rarity and roster.
   assert.equal(await p.evaluate(()=>globalThis.ArenaRoster316.byId(248).rank),'LR');
   assert.equal(await p.evaluate(()=>globalThis.ArenaRoster316.byId(417).rank),'SR');
   assert.equal(await p.locator('.dex281 article').count(),expectedBanner.length);assert.deepEqual((await p.locator('.dex281 article img').evaluateAll(imgs=>imgs.map(im=>Number(im.dataset.sprite)))).sort((a,b)=>a-b),expectedBanner);
   assert.equal(await p.locator('.dex281 article small').filter({hasText:'EXCLUSIVO ·'}).count(),16);
   assert.equal(await p.locator('.dex281 article small').filter({hasText:'PARTILHADO ·'}).count(),24);
   await p.locator('#backBanner281').click();
   assert.equal(await p.locator('.portalHero422 h2').innerText(),name);
   assert.equal(await p.locator('[data-banner22]').count(),3);
  }
  await p.locator('#summonClose22').click();await p.locator('arena-lobby button[data-go="dexBtn"]').click();await p.locator('#roster button[data-id]').first().waitFor();assert.deepEqual((await p.locator('#roster button[data-id]').evaluateAll(bs=>bs.map(b=>Number(b.dataset.id)))).sort((a,b)=>a-b),expectedRoster);await p.locator('#select.on #back').click({timeout:15000});await p.locator('#menu.on').waitFor({state:'visible'});assert.equal(await p.locator('#select.on').count(),0,'Pokédex must close after tapping Voltar');await p.locator('arena-lobby button[data-go="arenaPlay240"]').click();assert.deepEqual((await p.locator('#modes button[data-mode]').evaluateAll(bs=>bs.map(b=>b.dataset.mode))).sort(),['daily64','online54','ranked339','story460','survival','training']);await p.locator('#arenaModesClose240').click();await p.locator('arena-lobby button[data-go="arenaQuickRank451"]').click();await p.locator('#rankClose339').waitFor();await p.locator('#rankClose339').click();
  assert.equal(await p.locator('arena-lobby button[data-go="arenaPlay240"]').isVisible(),true);
  assert.equal(errors.length,0,errors.join('; '));
  console.log('V28.1 menu smoke '+width+'x'+height+' PASS');
  await c.close();
 }
}finally{await browser.close()}
