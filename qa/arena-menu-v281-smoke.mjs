import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {webkit} from '../.arena-qa/node_modules/playwright/index.mjs';
const root=resolve('pokemon-arena'),origin='https://pokemon-arena-legends.onrender.com',out='arena-menu-smoke';
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp4':'video/mp4'};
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
  await p.addInitScript(()=>{localStorage.setItem('arena-legends-v1',JSON.stringify({owned:[1,4,7,25,133],xp:{},balls:220,trainerProfile:{name:'QA',createdAt:'2026-01-01'},quality:'low'}))});
  await p.goto(origin+'/game.html?qa=1',{waitUntil:'domcontentloaded'});
  try{await p.locator('#tgSubmit').click({timeout:30000});}catch(e){console.error('Startup errors:',errors);await p.screenshot({path:out+'/startup-failure-'+width+'.png'}).catch(()=>{});throw e;}
  await p.locator('.rewardMenu281').waitFor();
  assert.equal(await p.locator('.calendar281 article').count(),7);
  await p.locator('[data-rewardtab281="pass"]').click();
  assert.equal(await p.locator('.passTrack281 article').count(),50);
  await p.locator('[data-rewardtab281="missions"]').click();
  assert.equal(await p.locator('.rewardTask281').count(),4);
  await p.locator('[data-rewardtab281="daily"]').click();
  await p.screenshot({path:out+'/rewards-'+width+'.png'});
  await p.locator('#rewardClose28').click();
  await p.locator('#settingsBtn').click();
  for(const [id,file] of [['tyranitar','tyranitar.glb'],['pachirisu','pachirisu-female.glb']]){const v=id==='tyranitar'?'3115':'3114';await p.waitForFunction(({id,v,file})=>document.querySelector('#'+id+'Status'+v)?.textContent.includes(file),{id,v,file});assert.equal(await p.locator('#'+id+'Choose'+v).isEnabled(),true);assert.equal(await p.locator('#'+id+'Restore'+v).isEnabled(),false);await p.locator('#'+id+'File'+v).setInputFiles({name:file,mimeType:'model/gltf-binary',buffer:Buffer.alloc(16)});await p.waitForFunction(({id,v})=>document.querySelector('#'+id+'Status'+v)?.textContent.includes('completo'),{id,v});}

  await p.waitForFunction(()=>document.querySelector('#stadiumStatus312')?.textContent.includes('Pikachu por importar'));
  assert.equal(await p.locator('#stadiumChoose312').isEnabled(),true);
  assert.equal(await p.locator('#stadiumRestore312').isEnabled(),false);
  await p.locator('#stadiumFile312').setInputFiles({name:'invalid.glb',mimeType:'model/gltf-binary',buffer:Buffer.alloc(16)});
  await p.waitForFunction(()=>document.querySelector('#stadiumStatus312')?.textContent.includes('GLB original'));
  assert.equal(await p.locator('#stadiumRestore312').isEnabled(),false);
  await p.waitForFunction(()=>document.querySelector('#charizardStatus313')?.textContent.includes('Charizard por importar'));
  assert.equal(await p.locator('#charizardChoose313').isEnabled(),true);
  assert.equal(await p.locator('#charizardRestore313').isEnabled(),false);
  await p.locator('#charizardFile313').setInputFiles({name:'invalid.glb',mimeType:'model/gltf-binary',buffer:Buffer.alloc(16)});
  await p.waitForFunction(()=>document.querySelector('#charizardStatus313')?.textContent.includes('Charizard 2.glb'));
  assert.equal(await p.locator('#charizardRestore313').isEnabled(),false);
  await p.waitForFunction(()=>document.querySelector('#mewtwoStatus314')?.textContent.includes('Mewtwo por importar'));
  assert.equal(await p.locator('#mewtwoChoose314').isEnabled(),true);
  assert.equal(await p.locator('#mewtwoRestore314').isEnabled(),false);
  await p.locator('#mewtwoFile314').setInputFiles({name:'invalid.glb',mimeType:'model/gltf-binary',buffer:Buffer.alloc(16)});
  await p.waitForFunction(()=>document.querySelector('#mewtwoStatus314')?.textContent.includes('mewtwo.glb completo'));
  assert.equal(await p.locator('#mewtwoRestore314').isEnabled(),false);
  await p.locator('#cancelSettings').click();

  await p.locator('#summonEntry22').click();
  await p.locator('.summonMenu281').waitFor();
  for(let i=0;i<1;i++){
   const banner=p.locator('.banner281');
   const layout=await p.evaluate(()=>{const b=document.querySelector('.banner281').getBoundingClientRect(),m=document.querySelector('.summonMenu281').getBoundingClientRect(),f=document.querySelector('.foot281').getBoundingClientRect();return {w:b.width,h:b.height,top:b.top,bottom:f.bottom,modalBottom:m.bottom,scroll:document.documentElement.scrollWidth,inner:innerWidth,footer:f.top}});
   assert.ok(layout.h>=200&&layout.w>=250&&layout.bottom<=layout.modalBottom+1&&layout.scroll<=layout.inner+1,JSON.stringify(layout));
   assert.equal(await banner.locator('img').count(),3);
   const name=await banner.locator('h2').innerText();
   await p.screenshot({path:out+'/summon-'+width+'-'+i+'.png'});
   await p.locator('#catalog281').click();
   assert.equal(await p.evaluate(()=>globalThis.ArenaRoster316.byId(248).rank),'SR');
   assert.equal(await p.evaluate(()=>globalThis.ArenaRoster316.byId(417).rank),'R');
   assert.equal(await p.locator('.dex281 article').count(),12);assert.deepEqual((await p.locator('.dex281 article img').evaluateAll(imgs=>imgs.map(im=>Number(im.dataset.sprite)))).sort((a,b)=>a-b),[4,6,25,68,132,133,147,150,183,246,248,417]);
   await p.locator('#backBanner281').click();
   assert.equal(await p.locator('.banner281 h2').innerText(),name);
   assert.equal(await p.locator('#nextBanner281').isVisible(),false);
  }
  await p.locator('#summonClose22').click();await p.locator('#dexBtn').click();await p.locator('#roster button[data-id]').first().waitFor();assert.deepEqual((await p.locator('#roster button[data-id]').evaluateAll(bs=>bs.map(b=>Number(b.dataset.id)))).sort((a,b)=>a-b),[4,6,25,68,132,133,147,150,183,246,248,417]);await p.locator('#back').click();await p.locator('#arenaPlay240').click();assert.deepEqual((await p.locator('#modes button[data-mode]').evaluateAll(bs=>bs.map(b=>b.dataset.mode))).sort(),['free','survival','tower','training']);assert.equal(errors.length,0,errors.join('; '));
  // Clean device: an owned but absent GLB must never block the first battle.
  await p.locator('#modes button[data-mode="free"]').click();
  await p.locator('#mlStart').waitFor();
  assert.equal(await p.locator('#mlStart').isEnabled(),true);
  assert.deepEqual(await p.locator('#mlRoster [data-ml-id]').evaluateAll(bs=>bs.map(b=>Number(b.dataset.mlId))),[68]);
  assert.equal(await p.locator('#mlRoster [data-ml-id="68"]').getAttribute('aria-pressed'),'true');
  const stored=await p.evaluate(()=>JSON.parse(localStorage.getItem('arena-legends-v1')));
  assert.ok(stored.owned.includes(4)&&stored.owned.includes(25)&&stored.owned.includes(68));
  await p.locator('#mlStart').click();
  await p.waitForFunction(()=>!!sessionStorage.getItem('arena20-v202-duel'));
  const duel=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('arena20-v202-duel')));
  assert.ok(duel.curated&&duel.fighters.every(f=>f.id===68&&!f.shiny));
  assert.equal(await p.locator('#modelBack316').count(),0);
  assert.equal(errors.length,0,errors.join('; '));
  console.log('V28.1 menu smoke '+width+'x'+height+' PASS');
  await c.close();
 }
}finally{await browser.close()}
