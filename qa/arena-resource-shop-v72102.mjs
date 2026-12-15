import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {webkit} from '../.arena-qa/node_modules/playwright/index.mjs';
const origin='https://pokemon-arena-legends.onrender.com',dir=resolve('pokemon-arena');
const types={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.css':'text/css'};
const browser=await webkit.launch();
try{
 for(const [width,height] of [[393,852],[375,667],[852,393]]){
  const c=await browser.newContext({viewport:{width,height},isMobile:width<height,hasTouch:true,serviceWorkers:'block'});
  const p=await c.newPage();const requests=[];
  await p.route('**/*',async r=>{const u=new URL(r.request().url());requests.push(u.pathname);if(u.origin!==origin)return r.request().resourceType()==='image'?r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"/>'}):r.abort();
    const f=resolve(dir,'.'+u.pathname);if(!f.startsWith(dir+'/'))return r.abort();try{await r.fulfill({contentType:types[extname(f)]||'application/octet-stream',body:await readFile(f)})}catch{await r.abort()}});
  await p.addInitScript(()=>localStorage.setItem('arena-legends-v1',JSON.stringify({owned:[1,4,7,25,133],xp:{},balls:220,trainerProfile:{name:'QA',createdAt:'2026-01-01'},quality:'low'})));
  await p.goto(origin+'/game.html');await p.locator('#tgSubmit').waitFor({timeout:60000});
  assert.match(await p.locator('#trainerGate').evaluate(e=>getComputedStyle(e).backgroundImage),/snorlax-menu\.webp/);
  assert.ok(await p.evaluate(()=>new Promise(ok=>{const i=new Image;i.onload=()=>ok(i.naturalWidth>0);i.onerror=()=>ok(false);i.src='./snorlax-menu.webp'})));
  assert.equal(await p.locator('#trainerGate video').count(),0);
  assert.ok(!requests.some(x=>/intro.*\.mp4/.test(x)));
  for(const id of ['tgSubmit','acNew52','acManage52','tgEdit']){const el=p.locator('#'+id);await el.scrollIntoViewIfNeeded();assert.ok(await el.isVisible(),id);assert.ok(await el.evaluate(e=>{const a=e.getBoundingClientRect(),b=e.closest('.tgPanel').getBoundingClientRect();return a.left>=b.left-2&&a.right<=b.right+2&&a.top>=b.top-2&&a.bottom<=b.bottom+2}),id+' bounds')}
  await p.locator('#acNew52').click();await p.locator('#account54[open]').waitFor();await p.locator('#dismiss54').click();
  await p.locator('#acManage52').click();await p.locator('#arenaAccounts52[open]').waitFor();await p.locator('#arenaAccounts52 .acClose52').click();
  await p.locator('#tgEdit').click();assert.ok(await p.locator('#tgName').isVisible());assert.equal(await p.locator('#tgName').inputValue(),'QA');
  await p.locator('#tgSubmit').click();
  // The returning trainer flow opens the daily/welcome rewards modal. Dismiss it via the real UI, without claiming or altering rewards.
  await p.locator('#modal.prizes541 #rewardClose28').waitFor({state:'visible'});
  await p.locator('#modal.prizes541 #rewardClose28').click();
  await p.locator('#overlay').waitFor({state:'hidden'});
  await p.locator('[data-go="shop54"]').click();
  await p.locator('#resourcePreview72101').click();
  const modal=p.locator('#modal.resourceShop387');await modal.waitFor();
  const before=await p.evaluate(()=>localStorage.getItem('arena-legends-v1'));
  for(const [key,count] of [['crystals',5],['credits',4],['balls',4],['energy',4]]){
   await modal.locator('[data-resource387="'+key+'"]').click();
   assert.equal(await modal.locator('[data-offer387]').count(),count);
   for(let i=0;i<count;i++){await modal.locator('[data-offer387]').nth(i).click();assert.match(await modal.locator('#resourceConfirmation387').innerText(),/Selecionado:/);assert.ok(await modal.getByRole('button',{name:'Pagamento indisponível'}).isDisabled());}
  }
  assert.equal(await p.evaluate(()=>localStorage.getItem('arena-legends-v1')),before);
  await modal.locator('#resourceBack387').click();await p.locator('#resourcePreview72101').waitFor();
  await c.close();console.log('Snorlax and resource shop passed',width,height);
 }
}finally{await browser.close()}
