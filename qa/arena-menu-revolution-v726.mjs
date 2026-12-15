import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {webkit} from '../.arena-qa/node_modules/playwright/index.mjs';
const root=resolve('pokemon-arena'),origin='https://pokemon-arena-legends.onrender.com',out='arena-menu-726-smoke';
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp4':'video/mp4'};
await mkdir(out,{recursive:true});
const browser=await webkit.launch({headless:true});
try{
 for(const [width,height] of [[393,852],[375,667]]){
  const c=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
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

  const host=p.locator('arena-lobby');
  const bounds=()=>host.evaluate(el=>{
    const s=el.shadowRoot,rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}},v={w:innerWidth,h:innerHeight};
    return {v,root:rect(el),nav:rect(s.querySelector('nav')),hero:rect(s.querySelector('.scene')),buttons:[...s.querySelectorAll('header button:not([hidden]),nav button,.primary button')].map(e=>({label:e.getAttribute('aria-label'),...rect(e)})),scrollX:document.documentElement.scrollWidth>innerWidth+1,sectionOverflow:getComputedStyle(s.querySelector('section')).overflowY,motion:getComputedStyle(s.querySelector('.scene img')).animationName};
  });
  for(const [w,h] of [[width,height],[852,393]]){
    await p.setViewportSize({width:w,height:h});
    const b=await bounds();
    const fits=r=>r.x>=-1&&r.y>=-1&&r.right<=w+1&&r.bottom<=h+1;
    assert.ok(!b.scrollX&&fits(b.hero)&&fits(b.nav)&&b.hero.h>0,JSON.stringify(b));
    assert.ok(b.buttons.every(r=>fits(r)&&r.w>=43&&r.h>=43),JSON.stringify(b.buttons));
    assert.equal(b.sectionOverflow,'auto');
    assert.equal(b.motion,'none');
    await p.screenshot({path:out+'/lobby-'+w+'x'+h+'.png'});
    await host.locator('[data-go="arenaPlay240"]').click();
    const modes=p.locator('#modes button[data-mode]');
    assert.deepEqual((await modes.evaluateAll(bs=>bs.map(b=>b.dataset.mode))).sort(),['daily64','online54','ranked339','story460','survival','training']);
    for(const mode of await modes.all()){
      await mode.scrollIntoViewIfNeeded();
      const r=await mode.boundingBox();
      assert.ok(r&&r.height>=43&&r.width>=43&&r.x>=-1&&r.x+r.width<=w+1,'Mode tile: '+JSON.stringify(r));
    }
    await p.screenshot({path:out+'/modes-'+w+'x'+h+'.png'});
    await p.locator('#arenaModesClose240').click();
    await host.locator('[data-go="arenaPlay240"]').click();
    await p.locator('#modes button[data-mode="daily64"]').click();
    const daily=p.frameLocator('#dailyFrame64');
    await daily.locator('#dailyEnergy726').waitFor();
    await daily.locator('#player option').first().waitFor({state:'attached'});
    assert.match(await daily.locator('#dailyEnergy726').innerText(),/^[0-5] \/ 5$/);
    for(const id of ['back','play']){
      const r=await daily.locator('#'+id).boundingBox();
      assert.ok(r&&r.height>=43&&r.width>=43&&r.x>=-1&&r.y>=-1&&r.x+r.width<=w+1&&r.y+r.height<=h+1,'Daily control '+id+': '+JSON.stringify(r));
    }
    await p.screenshot({path:out+'/daily-'+w+'x'+h+'.png'});
    await daily.locator('#back').click();
    await p.locator('#dailyFrame64').waitFor({state:'detached'});
    await host.locator('[data-go="arenaPlay240"]').waitFor();
    await host.locator('[data-go="arenaPlay240"]').click();
    await p.locator('#modes button[data-mode="ranked339"]').click();
    const ranked=p.locator('#modal.rankPremium581');
    await ranked.waitFor();
    assert.equal(await ranked.locator('.rpRanks > div').count(),7);
    for(const id of ['rankClose339','rpPrev581','rpNext581','rpRules581','rankStart339']){
      const button=ranked.locator('#'+id);
      await button.scrollIntoViewIfNeeded();
      const r=await button.boundingBox();
      assert.ok(r&&r.width>=43&&r.height>=43&&r.x>=-1&&r.y>=-1&&r.x+r.width<=w+1&&r.y+r.height<=h+1,'Ranked control '+id+': '+JSON.stringify(r));
    }
    await ranked.locator('#rpRules581').click();
    await ranked.locator('#rpRulesPanel581').waitFor();
    await p.screenshot({path:out+'/ranked-rules-'+w+'x'+h+'.png'});
    await ranked.locator('#rpRulesClose581').click();
    await ranked.locator('#rpRulesPanel581').waitFor({state:'hidden'});
    await ranked.locator('#rankClose339').scrollIntoViewIfNeeded();
    await p.screenshot({path:out+'/ranked-'+w+'x'+h+'.png'});
    await ranked.locator('#rankClose339').click();
    await p.locator('#overlay').waitFor({state:'hidden'});
    await host.locator('[data-go="arenaPlay240"]').waitFor();
    await host.locator('[data-go="dexBtn"]').click();
    await p.locator('#roster button[data-id]').first().waitFor();
    await p.locator('#select.on #back').click();
    await host.locator('[data-go="arenaPlay240"]').waitFor();
    // Secondary menus: navigation, state, responsive bounds and safe interactions.
    const checkControl=async (button,label)=>{
      await button.scrollIntoViewIfNeeded();
      const r=await button.boundingBox();
      assert.ok(r&&r.width>=43&&r.height>=43&&r.x>=-1&&r.y>=-1&&r.x+r.width<=w+1&&r.y+r.height<=h+1,label+': '+JSON.stringify(r));
    };
    await host.locator('[data-go="partyBtn"]').click();
    const team=p.locator('#modal.party5803');
    await team.waitFor();
    assert.equal(await team.locator('.p58grid .p58slot').count(),6);
    await checkControl(team.locator('#partyClose'),'Team close');
    await team.locator('#partySynTab5803').click();
    assert.equal(await team.locator('#partySynTab5803').getAttribute('aria-pressed'),'true');
    await team.locator('#partyResTab5803').click();
    await team.locator('#partySearch5803').fill('zzzz-no-match');
    assert.match(await team.locator('#partyReserve5803').innerText(),/Nenhum Pokémon/);
    await team.locator('#partySearch5803').fill('');
    await p.screenshot({path:out+'/team-'+w+'x'+h+'.png'});
    await team.locator('#partyClose').click();
    await p.locator('#overlay').waitFor({state:'hidden'});
    await host.locator('[data-go="bagBtn"]').click();
    const shop=p.locator('#modal.shop230');
    await shop.waitFor();
    await checkControl(shop.locator('#shopClose'),'Shop close');
    await shop.locator('[data-eco-qty="5"]').click();
    assert.ok(await shop.locator('[data-eco-qty="5"]').evaluate(e=>e.classList.contains('active')));
    await shop.locator('[data-eco-tab="inventory"]').click();
    await shop.locator('#healParty1910').waitFor();
    await shop.locator('[data-eco-tab="all"]').click();
    await p.screenshot({path:out+'/shop-'+w+'x'+h+'.png'});
    await shop.locator('#shopClose').click();
    await p.locator('#overlay').waitFor({state:'hidden'});
    await host.locator('[data-go="missionsBtn"]').click();
    const missions=p.locator('#modal.missions212');
    await missions.waitFor();
    await checkControl(missions.locator('#missionClose'),'Missions close');
    await missions.locator('[data-cat="ready"]').click();
    assert.equal(await missions.locator('[data-cat="ready"]').getAttribute('aria-pressed'),'true');
    await missions.locator('[data-cat="all"]').click();
    assert.ok(await missions.locator('.missionrow').count()>0);
    await p.screenshot({path:out+'/missions-'+w+'x'+h+'.png'});
    await missions.locator('#missionClose').click();
    await p.locator('#overlay').waitFor({state:'hidden'});
    await host.locator('[data-go="dexBtn"]').click();
    await p.locator('#select.album.on #roster button[data-id]').first().waitFor();
    await p.screenshot({path:out+'/pokedex-'+w+'x'+h+'.png'});
    await p.locator('#select.album.on #roster button[data-id]').first().click();
    await p.locator('#select.album.detailOpen .d421Hero').waitFor();
    await p.screenshot({path:out+'/pokedex-detail-'+w+'x'+h+'.png'});
    await p.locator('#select.on #detailBack').click();
    await p.locator('#select.on #back').click();
    await host.locator('[data-go="arenaPlay240"]').waitFor();
  }
  assert.equal(errors.length,0,errors.join('; '));
  await c.close();
 }
}finally{await browser.close()}
