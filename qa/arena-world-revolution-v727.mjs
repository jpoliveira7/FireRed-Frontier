import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {webkit} from '../.arena-qa/node_modules/playwright/index.mjs';
const root=resolve('pokemon-arena'),origin='https://pokemon-arena-legends.onrender.com',out='arena-world-727-smoke';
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
  const atlas=p.locator('.world727');await atlas.waitFor();
  assert.equal(await atlas.locator('.worldGrid727 button').count(),9);
  assert.equal(await atlas.locator('[data-world-state="done"]').count(),1);
  assert.equal(await atlas.locator('[data-world-state="current"]').count(),1);
  assert.equal(await atlas.locator('[data-world-state="locked"]').count(),7);
  assert.equal(await atlas.locator('[data-world-state="current"] .worldPin727').evaluate(e=>getComputedStyle(e).animationName),'none');
  await atlas.scrollIntoViewIfNeeded();
  await p.screenshot({path:out+'/atlas-'+w+'x'+h+'.png'});
  for(const b of await atlas.locator('button').all()){await b.scrollIntoViewIfNeeded();const rect=await b.boundingBox();assert.ok(rect&&rect.width>=44&&rect.height>=44&&rect.x>=-1&&rect.x+rect.width<=w+1);}
  await atlas.locator('[data-act="p:2"]').click();
  await p.locator('.screen.route').waitFor();
  assert.equal(await p.locator('.routeList .stop:disabled').count(),8);
  await p.locator('#back').click();
  await p.locator('.world727 [data-act="p:1"]').click();
  await p.locator('.screen.route').waitFor();
  assert.equal(await p.locator('.routeList .stop.done').count(),3);
  assert.equal(await p.locator('.routeList .stop.live').count(),1);
  assert.equal(await p.locator('.routeList .stop:disabled').count(),4);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('arena.story460.dev.v1'))),seed);
  await p.screenshot({path:out+'/route-'+w+'x'+h+'.png'});
  assert.deepEqual(errors,[]);
  await c.close();
 }
}finally{await browser.close()}
