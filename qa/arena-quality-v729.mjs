import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {webkit} from '../.arena-qa/node_modules/playwright/index.mjs';
const root=resolve('pokemon-arena'),origin='https://pokemon-arena-legends.onrender.com',out='arena-quality-729-smoke';
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp'};
await mkdir(out,{recursive:true});
const browser=await webkit.launch();
try{
 for(const [w,h] of [[393,852],[375,667],[852,393]]){
 for(const next of [0,40,360]){
  const c=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('Story page error:',e.stack||e.message)});p.on('requestfailed',r=>{if(r.resourceType()==='script')console.error('Script request failed:',r.url(),r.failure()?.errorText)});
  await c.route('**/*',async r=>{const u=new URL(r.request().url());if(r.request().resourceType()==='image'&&u.origin!==origin)return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80"/>'});if(u.origin!==origin)return r.abort();try{const file=resolve(root,'.'+decodeURIComponent(u.pathname));assert.ok(file.startsWith(root+'/'));return await r.fulfill({contentType:types[extname(file)]||'application/octet-stream',body:await readFile(file)})}catch{return r.fulfill({status:404,body:'Not found'})}});
  const seed={next,stars:{}};
  await p.addInitScript(s=>{if(localStorage.getItem('arena.story460.dev.v1')===null)localStorage.setItem('arena.story460.dev.v1',JSON.stringify(s))},seed);
  await p.goto(origin+'/story/index.html');
  const atlas=p.locator('.world727');await atlas.waitFor();
  assert.equal(await atlas.locator('[data-world-state="done"]').count(),Math.floor(next/40));
  assert.equal(await atlas.locator('[data-world-state="current"]').count(),next===360?0:1);
  assert.equal(await atlas.locator('[data-world-state="locked"]').count(),9-Math.floor(next/40)-(next===360?0:1));
  assert.match(await atlas.locator('.worldHead727').innerText(),new RegExp(next+'/360'));
  if(next<360){
   const locked=atlas.locator('[data-world-state="locked"]').first();
   await locked.click();
   assert.equal(await p.locator('.routeList .stop:disabled').count(),8);
   await p.locator('#back').click();
  }
  await p.locator('.worldExplore728').click();
  const view=p.locator('.screen.explore728');await view.waitFor();
  assert.equal(await view.locator('.regionNav728 button:disabled').count(),Math.max(0,8-Math.floor(next/40)));
  assert.equal(await view.locator('.thumb728 .mot728').count(),0,'Thumbnails must not create particle elements');
  assert.ok(await view.locator('.location728').count()>0);
  assert.ok(await view.locator('.location728').evaluateAll((bs,n)=>bs.every(b=>Number(b.dataset.act.split(':')[1])<=Math.min(n,359)),next));
  const rect=await view.locator('.dock').boundingBox();assert.ok(rect&&rect.y>=-1&&rect.y+rect.height<=h+1,'Dock must fit viewport');
  await p.screenshot({path:out+'/state-'+next+'-'+w+'x'+h+'.png'});
  await p.reload();await p.locator('.world727').waitFor();
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('arena.story460.dev.v1'))),seed);
  assert.deepEqual(errors,[]);
  await c.close();
 }
 }
}finally{await browser.close()}
