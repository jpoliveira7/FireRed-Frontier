import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createDashboard} from '../server/arena-commercial/dashboard.mjs';
import {RELEASE_POLICY} from '../pokemon-arena/ads/commercial-launch-v7314.mjs';
test('private dashboard authorization, HTML escaping, finance, CSRF and policy operations',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'arena-dashboard-'));const ledgerFile=join(dir,'ledger.json');
 await writeFile(ledgerFile,JSON.stringify({schema:1,campaigns:[{id:'a',sponsor:'Fictício',title:'Teste',stage:'contract',start:'2026-12-15',end:'2026-12-20',quoted:10000,received:2500}]}));
 const password='p'.repeat(48),calls=[];
 const policy={...RELEASE_POLICY,campaigns:[{name:'<script>alert(1)</script>',title:'Teste',start:10,end:20,destination:'https://example.com/'}]};
 const client=async(path,method,data)=>{calls.push({path,method,data});if(path.endsWith('/policy')&&!method)return {revision:1,policy,evaluation:{ready:false,blocked:['emergency-stop']}};if(path.endsWith('/history'))return {events:[]};return {revision:2}};
 assert.throws(()=>createDashboard({client,password:'short'}));
 const s=createDashboard({client,password,ledgerFile});await new Promise(r=>s.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+s.address().port,auth='Basic '+Buffer.from('arena:'+password).toString('base64');
 try{
  assert.equal((await fetch(base)).status,401);
  const page=await fetch(base,{headers:{Authorization:auth}});assert.equal(page.status,200);assert.equal(page.headers.get('cache-control'),'no-store');const html=await page.text();
  assert.match(html,/Calendário de campanhas/);assert.match(html,/Indicadores financeiros/);assert.match(html,/25,00/);assert.match(html,/&lt;script&gt;/);assert.ok(!html.includes('<script>'));assert.ok(!html.includes(password));
  const csrf=html.match(/name="csrf" value="([a-f0-9]+)"/)[1];
  const post=(path,params,origin=base)=>fetch(base+path,{method:'POST',redirect:'manual',headers:{Authorization:auth,Origin:origin,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(params)});
  assert.equal((await post('/stop',{csrf:'bad'})).status,403);
  assert.equal((await post('/stop',{csrf},'https://example.com')).status,403);
  assert.equal((await post('/stop',{csrf})).status,303);
  assert.equal((await post('/apply',{csrf,revision:'1',policy:'bad'})).status,400);
  assert.equal((await post('/apply',{csrf,revision:'1',policy:JSON.stringify(RELEASE_POLICY)})).status,303);
  assert.deepEqual(calls.filter(c=>c.method).map(c=>c.method),['POST','PUT']);
 }finally{await new Promise(r=>s.close(r));await rm(dir,{recursive:true,force:true})}
});
