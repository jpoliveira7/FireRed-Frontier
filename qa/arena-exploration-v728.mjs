import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {webkit} from '../.arena-qa/node_modules/playwright/index.mjs';
const root=resolve('pokemon-arena'),origin='https://pokemon-arena-legends.onrender.com',out='arena-exploration-728-smoke';
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp'};
await mkdir(out,{recursive:true});
const browser=await webkit.launch();
try{
 for(const [w,h] of [[393,852],[375,667],[852,393]]){
  const c=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('Story page error:',e.stack||e.message)});p.on('requestfailed',r=>{if(r.resourceType()==='script')console.error('Script request failed:',r.url(),r.failure()?.errorText)});
  await c.route('**/*',async r=>{const u=new URL(r.request().url());if(r.request().resourceType()==='image'&&u.origin!==origin)return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80"/>'});if(u.origin!==origin)return r.abort();try{const file=resolve(root,'.'+decodeURIComponent(u.pathname));assert.ok(file.startsWith(root+'/'));return await r.fulfill({contentType:types[extname(file)]||'application/octet-stream',body:await readFile(file)})}catch{return r.fulfill({status:404,body:'Not found'})}});
  const seed={next:43,stars:{0:3,42:2}};
  await p.addInitScript(s=>localStorage.setItem('arena.story460.dev.v1',JSON.stringify(s)),seed);
  await p.goto(origin+'/story/index.html');
  await p.locator('.worldExplore728').click();
  const view=p.locator('.screen.explore728');await view.waitFor();
  assert.equal(await view.locator('.regionNav728 button').count(),9);
  assert.equal(await view.locator('.regionNav728 button:disabled').count(),7);
  assert.equal(await view.locator('.regionNav728 [aria-pressed="true"]').innerText(),'Kanto');
  await view.locator('[data-act="explore728:0"]').click();
  assert.ok(await view.locator('.location728').count()>0);
  assert.ok(await view.locator('.location728').evaluateAll(bs=>bs.every(b=>Number(b.dataset.act.split(':')[1])<40)));
  await p.screenshot({path:out+'/locations-'+w+'x'+h+'.png'});
  const first=view.locator('.location728').first();await first.click();
  const scene=p.locator('.screen.scene');await scene.waitFor();
  const atmosphere=scene.locator('.stage .atmos728');await atmosphere.waitFor();
  assert.ok(['interior','ice','cave','ocean','desert','sky','city','forest'].includes(await atmosphere.getAttribute('data-biome')));
  assert.equal(await atmosphere.locator('.mot728').count(),10);
  assert.equal(await atmosphere.locator('.mot728').first().evaluate(e=>getComputedStyle(e).animationName),'none');
  assert.equal(await atmosphere.evaluate(e=>getComputedStyle(e).pointerEvents),'none');
  await p.emulateMedia({reducedMotion:'no-preference'});
  assert.equal(await atmosphere.locator('.mot728').first().evaluate(e=>getComputedStyle(e).animationName),'mot728');
  await p.screenshot({path:out+'/scene-'+w+'x'+h+'.png'});
  await p.locator('#back').click();
  await p.locator('.screen.route').waitFor();
  await p.locator('#back').click();
  await p.locator('.worldExplore728').click();
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('arena.story460.dev.v1'))),seed);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);
  await c.close();
 }
}finally{await browser.close()}
