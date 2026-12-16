import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {webkit,chromium} from '../.arena-qa/node_modules/playwright/index.mjs';
const origin='https://pokemon-arena-legends.onrender.com',cloud='https://pokemon-arena-cloud56.onrender.com',dir=resolve('pokemon-arena'),fixture=resolve('pokemon-arena/game.html');
const types={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.css':'text/css'};
const token='a'.repeat(64),clone=o=>JSON.parse(JSON.stringify(o));
for(const [engine,browserType] of [['WebKit',webkit],['Chromium',chromium]]){
 const browser=await browserType.launch();
 try{
 const c=await browser.newContext({viewport:{width:393,height:852},isMobile:engine==='WebKit',hasTouch:true,serviceWorkers:'block'}),p=await c.newPage();
 let remote={revision:0,snapshot:null},consent=false,events=[],writes=0,withdrawals=0,firstConsentGet=true;const failures=[];
 p.on('pageerror',e=>{if(/Telemetry|telemetry|collector|consent/i.test(e.message))failures.push(e.message)});
 await p.route('**/*',async r=>{
  const u=new URL(r.request().url()),req=r.request();
  if(u.origin===cloud){
   const headers={'access-control-allow-origin':origin,'access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'content-type,authorization'};
   if(req.method()==='OPTIONS')return r.fulfill({status:204,headers});
   const reply=(body,status=200)=>r.fulfill({status,headers,contentType:'application/json',body:JSON.stringify(body)});
   if(u.pathname==='/health')return reply({ok:true,cloud:true,demo:false,emailAuth:true,telemetry:true});
   if(u.pathname==='/api/email/login')return reply({arenaToken:token,profile:{name:'TrainerQA'}});
   if(req.headers().authorization!=='Bearer '+token)return reply({error:'Not authenticated'},401);
   if(u.pathname==='/api/email/status')return reply({linked:true});
   if(u.pathname==='/api/adventure'&&req.method()==='GET')return reply(remote);
   if(u.pathname==='/api/adventure'&&req.method()==='POST'){const x=req.postDataJSON();if(x.revision!==remote.revision)return reply({error:'Conflito'},409);remote={revision:remote.revision+1,snapshot:clone(x.snapshot),updated:Date.now()};return reply({revision:remote.revision,updated:remote.updated})}
   if(u.pathname==='/api/telemetry/consent'){if(req.method()==='GET'&&firstConsentGet){firstConsentGet=false;return reply({error:'Temporary unavailable'},503)}if(req.method()==='POST'){writes++;consent=req.postDataJSON().enabled===true;if(!consent){withdrawals++;events=[]}}return reply({enabled:consent})}
   if(u.pathname==='/api/telemetry/events'){if(!consent)return reply({error:'No consent'},403);const batch=req.postDataJSON().events;events.push(...batch);return reply({accepted:batch.length})}
   return reply({error:'Mock only'},503)
  }
  if(u.origin!==origin)return req.resourceType()==='image'?r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"/>'}):r.abort();
  const f=u.pathname==='/game.html'?fixture:resolve(dir,'.'+u.pathname);if(f!==fixture&&!f.startsWith(dir+'/'))return r.abort();try{await r.fulfill({contentType:types[extname(f)]||'application/octet-stream',body:await readFile(f)})}catch{await r.abort()}
 });
 await p.goto(origin+'/game.html');
 await p.locator('#acNew52').click({timeout:60000});
 const form=p.locator('#emailCredentials54');
 await form.waitFor({state:'visible',timeout:30000});
 await form.locator('[name=email]').fill('test@example.com');await form.locator('[name=password]').fill('valid-password-123');await form.locator('#emailSubmit54').click();
 const checkbox=p.getByLabel('Partilhar estatísticas de utilização (opcional)',{exact:false});
 await checkbox.waitFor({state:'visible',timeout:30000});
 const retry=p.locator('.telemetryRetry7303');await retry.waitFor({state:'visible',timeout:30000});assert.equal(await checkbox.isDisabled(),true);assert.equal(writes,0);await retry.click();
 const panel=p.locator('.accountTelemetry7303'),grid=p.locator('#connected54');const pb=await panel.boundingBox(),gb=await grid.boundingBox();assert.ok(pb&&gb&&pb.width>=gb.width-2,'Privacy panel must occupy both columns');assert.ok(await p.locator('#account54').evaluate(d=>d.getBoundingClientRect().width<=innerWidth),'Dialog fits viewport');
 await p.waitForFunction(()=>{const e=[...document.querySelectorAll('#connected54 input[type=checkbox]')].find(x=>x.parentElement.textContent.includes('Partilhar estatísticas'));return e&&!e.disabled});
 assert.equal(await checkbox.isChecked(),false);assert.equal(writes,0);assert.equal(events.length,0);
 await checkbox.check();await p.waitForFunction(()=>{const e=[...document.querySelectorAll('#connected54 input[type=checkbox]')].find(x=>x.parentElement.textContent.includes('Partilhar estatísticas'));return e?.checked&&!e.disabled});
 assert.equal(consent,true);
 await p.evaluate(()=>{window.ArenaTelemetryV6.battle('story','win',2);window.ArenaTelemetryV6.summons([{rank:'SR'}]);window.dispatchEvent(new Event('pagehide'))});
 const end=Date.now()+15000;while(!events.some(x=>x.name==='battle_end')&&Date.now()<end)await new Promise(r=>setTimeout(r,200));
 assert.ok(events.some(x=>x.name==='session_start'));assert.ok(events.some(x=>x.name==='battle_end'&&x.detail==='campaign'&&x.outcome==='win'));assert.ok(events.some(x=>x.name==='summon_result'&&x.outcome==='sr'));assert.ok(events.some(x=>x.name==='session_end'));
 assert.ok(events.every(x=>!('uid' in x)&&!('token' in x)&&!('email' in x)));
 await checkbox.uncheck();await p.waitForFunction(()=>{const e=[...document.querySelectorAll('#connected54 input[type=checkbox]')].find(x=>x.parentElement.textContent.includes('Partilhar estatísticas'));return e&&!e.checked&&!e.disabled});
 assert.equal(consent,false);assert.equal(withdrawals,1);assert.equal(events.length,0);
 assert.ok(remote.revision>=1);assert.deepEqual(failures,[]);
 await c.close();console.log(engine+' consent, login, telemetry and withdrawal passed (mock, all production requests intercepted)');
 }finally{await browser.close()}
}
