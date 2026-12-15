import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {webkit} from '../.arena-qa/node_modules/playwright/index.mjs';
const origin='https://pokemon-arena-legends.onrender.com',cloud='https://pokemon-arena-cloud56.onrender.com',dir=resolve('pokemon-arena');
const types={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.css':'text/css'};
const browser=await webkit.launch();
try{
 for(const [width,height] of [[393,852],[375,667],[852,393]]){
  const c=await browser.newContext({viewport:{width,height},isMobile:width<height,hasTouch:true,serviceWorkers:'block'}),p=await c.newPage(),requests=[];
  const health={ok:true,cloud:true,demo:false,emailAuth:true};
  await p.route('**/*',async r=>{
   const u=new URL(r.request().url());
   if(u.origin===cloud){
    const headers={'access-control-allow-origin':origin,'access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'content-type,authorization'};
    if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers});
    let body;
    if(u.pathname==='/health')body=health;
    else if(u.pathname==='/api/email/request'){requests.push(r.request().postDataJSON());body={ok:true}}
    else if(u.pathname==='/api/email/confirm'){requests.push(r.request().postDataJSON());body={ok:true,recoveryCode:'test-only'}}
    else if(u.pathname==='/api/email/login'){requests.push(r.request().postDataJSON());return r.fulfill({status:401,headers,contentType:'application/json',body:JSON.stringify({error:'Credenciais inválidas'})})}
    else return r.fulfill({status:503,headers,contentType:'application/json',body:'{"error":"Mock only"}'});
    return r.fulfill({headers,contentType:'application/json',body:JSON.stringify(body)});
   }
   if(u.origin!==origin)return r.request().resourceType()==='image'?r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"/>'}):r.abort();
   const f=resolve(dir,'.'+u.pathname);if(!f.startsWith(dir+'/'))return r.abort();try{await r.fulfill({contentType:types[extname(f)]||'application/octet-stream',body:await readFile(f)})}catch{await r.abort()}
  });
  await p.goto(origin+'/game.html');
  await p.locator('#acNew52').click({timeout:60000});
  const form=p.locator('#emailCredentials54');
  await form.waitFor({state:'visible',timeout:30000});
  assert.equal(await p.locator('#credentials54').isVisible(),false);
  assert.ok(await form.locator('input[type=email]').isVisible());
  assert.equal(await form.locator('#emailSubmit54').innerText(),'Iniciar sessão');
  const dialog=p.locator('#account54');
  assert.ok(await dialog.evaluate(e=>{const b=e.getBoundingClientRect();return b.left>=-1&&b.right<=innerWidth+1&&b.top>=-1&&b.bottom<=innerHeight+1}));
  const email=form.locator('[name=email]');await email.fill('test@example.com');await form.locator('[name=password]').fill('invalid-password');await form.locator('#emailSubmit54').click();
  await p.waitForFunction(()=>document.querySelector('#status54').textContent==='Credenciais inválidas');
  assert.equal(await form.locator('[name=password]').inputValue(),'');
  await form.locator('[data-email-mode=register]').click();
  await form.locator('[name=name]').fill('TrainerQA');await form.locator('#emailSend54').click();
  await form.locator('#emailCodeLabel54').waitFor();
  assert.equal(requests.at(-1).purpose,'register');assert.equal(requests.at(-1).email,'test@example.com');
  await form.locator('[data-email-mode=reset]').click();
  assert.equal(await form.locator('#emailNameLabel54').isVisible(),false);
  await form.locator('#emailSend54').click();await form.locator('#emailCodeLabel54').waitFor();
  await form.locator('[name=code]').fill('a'.repeat(64));await form.locator('[name=password]').fill('new-password-123');await form.locator('#emailSubmit54').click();
  await p.waitForFunction(()=>document.querySelector('#status54').textContent.includes('Palavra-passe alterada'));
  assert.equal(requests.at(-1).purpose,'reset');assert.equal(requests.at(-1).code,'a'.repeat(64));
  await p.locator('#legacyMode54').click();assert.ok(await p.locator('#credentials54').isVisible());assert.equal(await form.isVisible(),false);
  await p.locator('#dismiss54').click();health.emailAuth=false;
  await p.locator('#acNew52').click();await p.waitForFunction(()=>!document.querySelector('#account54').hasAttribute('aria-busy'));
  assert.equal(await form.isVisible(),false);assert.ok(await p.locator('#credentials54').isVisible());
  await c.close();console.log('Email form and fallback passed',width,height);
 }
}finally{await browser.close()}
