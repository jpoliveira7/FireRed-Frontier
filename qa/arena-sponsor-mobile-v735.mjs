import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {webkit} from '../.arena-qa/node_modules/playwright/index.mjs';
const root=resolve('pokemon-arena'),origin='https://pokemon-arena-legends.onrender.com',out='arena-sponsor-735-smoke';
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
  await p.goto(origin+'/game.html?qa=1&adsPreview=1',{waitUntil:'domcontentloaded'});
  try{await p.locator('#tgSubmit').click({timeout:30000});}catch(e){console.error('Startup errors:',errors);await p.screenshot({path:out+'/startup-failure-'+width+'.png'}).catch(()=>{});throw e;}
  await p.locator('#modal.prizes541 .club541').waitFor();
  await p.locator('#sponsorEntry735').click();
  const panel=p.locator('#modal.sponsor735');await panel.waitFor();
  assert.equal(await panel.locator('[data-sp]:disabled').count(),3);
  const wallet=await p.locator('arena-lobby #money').innerText();
  await panel.locator('#spAllow').click();
  for(const [w,h] of [[width,height],[852,393]]){
   await p.setViewportSize({width:w,height:h});
   for(const id of ['spClose','spBack']){const r=await panel.locator('#'+id).boundingBox();assert.ok(r&&r.width>=44&&r.height>=44&&r.x>=-1&&r.y>=-1&&r.x+r.width<=w+1&&r.y+r.height<=h+1,JSON.stringify(r))}
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await p.screenshot({path:out+'/offers-'+w+'x'+h+'.png'});
  }
  await p.setViewportSize({width,height});
  const yen=panel.locator('[data-sp="yen"]');await yen.click();
  await panel.locator('#spCancel').click();assert.match(await panel.locator('.spStatus').innerText(),/cancelada/);
  await yen.click();await panel.locator('.spStatus').getByText(/registada/).waitFor({timeout:10000});
  assert.equal(await p.locator('arena-lobby #money').innerText(),wallet);
  await panel.locator('#spDeny').click();assert.equal(await panel.locator('[data-sp]:disabled').count(),3);
  await panel.locator('#spBack').click();await p.locator('#rewardClose28').click();
  await p.locator('arena-lobby [data-go="shop54"]').click();await p.locator('#sponsorShop735').click();await panel.waitFor();
  assert.equal(await panel.locator('[data-sp]:disabled').count(),3);
  await panel.locator('#spBack').click();await p.locator('#shopClose').click();
  assert.deepEqual(errors,[]);
  await c.close();
 }
}finally{await browser.close()}
