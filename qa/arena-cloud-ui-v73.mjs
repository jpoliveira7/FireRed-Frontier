import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {webkit} from '../.arena-qa/node_modules/playwright/index.mjs';
const origin='https://pokemon-arena-legends.onrender.com',cloud='https://pokemon-arena-cloud56.onrender.com',dir=resolve('pokemon-arena');
const types={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.css':'text/css'};
const token='a'.repeat(64),clone=o=>JSON.parse(JSON.stringify(o));
const browser=await webkit.launch();
try{
 for(const [width,height] of [[393,852],[375,667],[852,393]]){
  const c=await browser.newContext({viewport:{width,height},isMobile:width<height,hasTouch:true,serviceWorkers:'block'}),p=await c.newPage(),mutations=[];
  const health={ok:true,cloud:true,demo:false,emailAuth:true,adventureHistory:true,secureWallet:true,secureSummon:true};
  let remote={revision:0,snapshot:null},prior=null,balls=78,receipt=null,draws=0,loseResponse=true;
  await p.route('**/*',async r=>{
   const u=new URL(r.request().url()),req=r.request();
   if(u.origin===cloud){
    const headers={'access-control-allow-origin':origin,'access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'content-type,authorization'};
    if(req.method()==='OPTIONS')return r.fulfill({status:204,headers});
    const reply=(body,status=200)=>r.fulfill({status,headers,contentType:'application/json',body:JSON.stringify(body)});
    if(u.pathname==='/health')return reply(health);
    if(u.pathname==='/api/email/login')return reply({arenaToken:token,profile:{name:'TrainerQA'}});
    if(req.headers().authorization!=='Bearer '+token)return reply({error:'Not authenticated'},401);
    if(u.pathname==='/api/email/status')return reply({linked:true});
    if(u.pathname==='/api/adventure'&&req.method()==='GET')return reply(remote);
    if(u.pathname==='/api/adventure'&&req.method()==='POST'){
     const x=req.postDataJSON();
     if(x.revision!==remote.revision)return reply({error:'Conflito'},409);
     remote={revision:remote.revision+1,snapshot:clone(x.snapshot),updated:Date.now()};
     return reply({revision:remote.revision,updated:remote.updated});
    }
    if(u.pathname==='/api/secure-wallet')return reply({balances:{crystals:123,credits:456,balls,energy:9}});
    if(u.pathname==='/api/secure-wallet/inventory')return reply({pity:receipt?1:0,items:receipt?[{id:25,rank:'SR',shiny:false,quantity:1}]:[],recent:receipt?[{requestId:receipt.requestId,banner:150,quantity:1,created:receipt.created}]:[]});
    if(u.pathname==='/api/secure-wallet/summon'){
     const x=req.postDataJSON();
     assert.equal(x.banner,150);assert.equal(x.count,1);assert.match(x.requestId,/^[a-f0-9]{32}$/);
     if(!receipt){draws++;balls-=20;receipt={requestId:x.requestId,banner:x.banner,created:Date.now(),items:[{id:25,rank:'SR',shiny:false}],cost:20,balanceAfter:balls,pity:1,rulesVersion:'test'};}
     assert.equal(x.requestId,receipt.requestId);
     if(loseResponse){loseResponse=false;return r.abort();}
     return reply({...receipt,applied:false});
    }
    if(u.pathname==='/api/secure-wallet/receipt'){
     const x=req.postDataJSON();
     return receipt&&x.requestId===receipt.requestId?reply({...receipt,applied:false}):reply({error:'Not found'},404);
    }
    if(u.pathname==='/api/adventure/history')return reply({versions:prior?[{revision:prior.revision,saved_at:prior.updated}]:[]});
    if(u.pathname==='/api/adventure/restore'){
     const x=req.postDataJSON();mutations.push(x);
     if(!prior||x.targetRevision!==prior.revision||x.revision!==remote.revision)return reply({error:'Conflito'},409);
     remote={revision:remote.revision+1,snapshot:clone(prior.snapshot),updated:Date.now()};
     return reply({revision:remote.revision,updated:remote.updated});
    }
    return reply({error:'Mock only'},503);
   }
   if(u.origin!==origin)return req.resourceType()==='image'?r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"/>'}):r.abort();
   const f=resolve(dir,'.'+u.pathname);if(!f.startsWith(dir+'/'))return r.abort();try{await r.fulfill({contentType:types[extname(f)]||'application/octet-stream',body:await readFile(f)})}catch{await r.abort()}
  });
  await p.goto(origin+'/game.html');
  await p.locator('#acNew52').click({timeout:60000});
  const form=p.locator('#emailCredentials54'),dialog=p.locator('#account54'),wallet=p.locator('#wallet73'),history=p.locator('#history73'),choices=p.locator('#choices54');
  await form.waitFor({state:'visible',timeout:30000});
  assert.equal(await wallet.isVisible(),false);assert.equal(await history.isVisible(),false);
  await form.locator('[name=email]').fill('test@example.com');await form.locator('[name=password]').fill('valid-password-123');await form.locator('#emailSubmit54').click();
  await history.waitFor({state:'visible',timeout:30000});
  await p.waitForFunction(()=>!document.querySelector('#account54').hasAttribute('aria-busy'));
  assert.ok(remote.revision>=1);
  await wallet.click();
  await p.locator('.cloudWallet73').waitFor();
  assert.match(await choices.innerText(),/Cristais\s*123/);assert.match(await choices.innerText(),/Pokébolas\s*78/);
  assert.ok(await dialog.evaluate(e=>{const b=e.getBoundingClientRect();return b.left>=-1&&b.right<=innerWidth+1&&b.top>=-1&&b.bottom<=innerHeight+1}));
  const summon=p.locator('#summon74');
  await summon.waitFor({state:'visible'});
  await summon.click();
  await choices.getByRole('button',{name:'Mewtwo · 1× · 20 PB',exact:true}).click();
  await choices.getByRole('button',{name:'Cancelar',exact:true}).click();
  assert.equal(draws,0);
  await choices.getByRole('button',{name:'Mewtwo · 1× · 20 PB',exact:true}).click();
  await choices.getByRole('button',{name:'Confirmar invocação',exact:true}).click();
  await p.waitForFunction(()=>!document.querySelector('#account54').hasAttribute('aria-busy'));
  assert.equal(draws,1);assert.equal(balls,58);
  await summon.click();
  await choices.getByRole('button',{name:'Recuperar invocação',exact:true}).click();
  await choices.getByRole('button',{name:'Ver coleção protegida',exact:true}).waitFor();
  await choices.getByRole('button',{name:'Ver coleção protegida',exact:true}).click();
  await p.waitForFunction(()=>document.querySelector('#status54').textContent.includes('Pokébolas protegidas: 58'));
  assert.match(await choices.innerText(),/Pikachu ×1/);
  assert.equal(draws,1);
  await history.click();
  await p.waitForFunction(()=>document.querySelector('#status54').textContent.includes('Ainda não há'));
  prior=clone(remote);prior.snapshot.credits=12;
  remote={revision:prior.revision+1,snapshot:clone(remote.snapshot),updated:Date.now()};
  await history.click();
  await choices.getByRole('button',{name:new RegExp('Revisão '+prior.revision)}).click();
  await choices.getByRole('button',{name:'Confirmar restauro'}).waitFor();
  assert.equal(mutations.length,0);
  await choices.getByRole('button',{name:'Cancelar',exact:true}).click();
  await p.waitForFunction(()=>!document.querySelector('#account54').hasAttribute('aria-busy'));
  assert.equal(mutations.length,0);
  await history.click();
  await choices.getByRole('button',{name:new RegExp('Revisão '+prior.revision)}).click();
  const expected={revision:remote.revision,targetRevision:prior.revision};
  await choices.getByRole('button',{name:'Confirmar restauro'}).click();
  await p.waitForFunction(()=>!document.querySelector('#account54')?.hasAttribute('aria-busy'),null,{timeout:30000});
  assert.deepEqual(mutations,[expected]);
  assert.equal(remote.snapshot.credits,12);
  await c.close();console.log('Cloud wallet and recovery mock passed',width,height);
 }
}finally{await browser.close()}
