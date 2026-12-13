import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {webkit} from '../.arena-qa/node_modules/playwright/index.mjs';
const root=resolve('pokemon-arena'),origin='https://pokemon-arena-legends.onrender.com',out='arena-studio-smoke';
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp4':'video/mp4','.glb':'model/gltf-binary'};
await mkdir(out,{recursive:true});
const browser=await webkit.launch({headless:true});
try{
 for(const [width,height] of [[393,852],[375,667]]){
  const c=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:true,serviceWorkers:'block'});
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  // Local source files; deterministic stand-ins for remote art in offline CI.
  await c.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==origin){
    if(r.request().resourceType()==='image'||/\.(png|webp|gif)$/.test(u.pathname))return r.fulfill({contentType:'image/svg+xml',headers:{'access-control-allow-origin':'*'},body:'<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><circle cx="80" cy="80" r="64" fill="#758abb"/></svg>'});
    return r.abort();
   }
   try{const local=resolve(root,'.'+decodeURIComponent(u.pathname));assert.ok(local.startsWith(root+'/'));await r.fulfill({contentType:types[extname(local)]||'application/octet-stream',body:await readFile(local)})}catch{await r.fulfill({status:404,body:'Not found'})}
  });
  await p.addInitScript(()=>{localStorage.setItem('arena-legends-v1',JSON.stringify({owned:[4,25,68,133],party:[25,68],credits:5000,xp:{},balls:220,trainerProfile:{name:'QA',createdAt:'2026-01-01'},quality:'low'}))});
  await p.goto(origin+'/game.html?qa=1',{waitUntil:'domcontentloaded'});
  try{await p.locator('#tgSubmit').click({timeout:30000});}catch(e){console.error('Startup errors:',errors);await p.screenshot({path:out+'/startup-failure-'+width+'.png'}).catch(()=>{});throw e;}
  await p.locator('#modal.prizes541 .club541').waitFor();
  await p.locator('#rewardClose28').click();
  await p.locator('arena-lobby [data-go="partyBtn"]').click();
  const party=p.locator('#modal.party5803');await party.waitFor();const slots=party.locator('.p58grid > [data-slot]');assert.equal(await slots.count(),6);const g=await party.locator('.p58grid').boundingBox();for(const b of await slots.all()){const r=await b.boundingBox();assert.ok(r&&g&&r.x>=g.x-1&&r.y>=g.y-1&&r.x+r.width<=g.x+g.width+1&&r.y+r.height<=g.y+g.height+1,'team card clipped')}await party.locator('#partyResTab5803').click();await party.locator('#partyResPanel5803').waitFor();assert.equal(await slots.count(),6);await party.locator('#partySynTab5803').click();await party.locator('#synergy336').waitFor();await party.locator('#partyResTab5803').click();await party.locator('#partyResPanel5803').waitFor();
  await p.locator('[data-profile="68"]').first().click();
  const modal=p.locator('#modal.studio370');
  await modal.waitFor();
  assert.equal(await modal.locator('.studioTabs370 > button').count(),3);const hero=await modal.locator('#studioVisual381').boundingBox();assert.ok(hero&&hero.height>0,'persistent model stage absent');
  const footer=await modal.locator('.studioFoot370').boundingBox();
  assert.ok(footer&&footer.y+footer.height<=height+1,'footer overflow');
  async function tab(key){await modal.locator('[data-studio-tab="'+key+'"]:visible').click();await modal.locator('#academy242-'+key).waitFor();assert.equal(await modal.locator('.studioPane370:visible').count(),1);const stage=await modal.locator('#studioVisual381').boundingBox();assert.ok(stage&&Math.abs(stage.y-hero.y)<=1&&Math.abs(stage.height-hero.height)<=1,'model stage moved');const foot=await modal.locator('.studioFoot370').boundingBox();assert.ok(Math.abs(foot.y-footer.y)<=1,'footer moved');assert.equal(await modal.locator('#academyTrain').isVisible(),true);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
  await tab('profile');await p.screenshot({path:out+'/profile-'+width+'.png'});
  await tab('stats');assert.equal(await modal.locator('meter').count(),6);
  await p.screenshot({path:out+'/stats-'+width+'.png'});
  await tab('develop');assert.equal(await modal.locator('[data-studio-action]:visible').count(),4);
  await p.screenshot({path:out+'/develop-'+width+'.png'});
  for(const [key,back] of [['awaken','#aw362Back'],['boost','#boost363Back'],['gear','#gear364Back'],['special','#specialBack365']]){
   await modal.locator('[data-studio-action="'+key+'"]').click();await p.locator(back).waitFor();await p.locator(back).click();await modal.locator('#academy242-develop').waitFor();
  }
  await tab('evolution');assert.ok(await modal.locator('.studioForm370').count()>=1);
  await tab('moves');assert.equal(await modal.locator('.studioKit370 article').count(),4);
  await modal.locator('#studioNext370').click();assert.equal(await modal.locator('#studioPage370').innerText(),'2 / 3');
  await modal.locator('#studioNext370').click();assert.equal(await modal.locator('#studioNext370').isEnabled(),false);
  await modal.locator('#studioPrev370').click();assert.equal(await modal.locator('#studioPage370').innerText(),'2 / 3');
  await p.screenshot({path:out+'/moves-'+width+'.png'});
  await modal.locator('#academyBack').click();await p.locator('[data-profile="68"]').first().waitFor();
  assert.equal(errors.length,0,errors.join('; '));console.log('Studio 38.1 '+width+'x'+height+' PASS');await c.close();
 }
}finally{await browser.close()}
