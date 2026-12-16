import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createViews} from './assets/views.mjs';
import {esc,chart,tab,money} from './assets/ui.mjs';
const sampleTelemetry={collection:'enabled',events:6,dau:1,wau:1,mau:1,active:1,battles:2,wins:1,quits:1,summons:1,errors:0,avgSessionMs:120000,daily:[{date:'2026-01-01',active:1}],retention:[{day:1,eligible:2,returned:1}],modes:[{mode:'campaign',battles:2,wins:1,quits:1}],rarities:[{rarity:'rare',total:1}]};
const sampleGame={collection:'enabled',battleStarts:3,battleEnds:2,completed:1,wins:1,quits:1,avgBattleMs:120000,characterCoverage:2,bannerCoverage:1,characters:[{id:'qa-character',uses:2,wins:1,completed:1,quits:1}],banners:[{id:'qa-banner',results:1,high_rarity:0}],progression:[{step:'qa-tutorial',players:1,events:1}],versions:[{version:'1.0.0',players:1,errors:0}],daily:[{date:'2026-01-01',battles:2,summons:1}]};
const pages=['home','users','finance','ads','expenses','drafts','economy','summons','game','characters','progression','liveops','events','rewards','promos','remote','diagnostics','security'];
const sample={liveops:{delivery:'not_connected',counts:{draft:1,reviewed:0,archived:0,upcoming:1},items:[{id:'00000000-0000-0000-0000-000000000003',kind:'promo',title:'QA LiveOps',starts_on:'2026-12-16',ends_on:'2026-12-20',state:'draft',revision:1,payload:{code:'QA2026',resource:'credits',quantity:1,limit:10},history:[{revision:1,action:'create',at:'2026-12-16T00:00:00Z'}]}]},business:{expenseTotal:1234,expenseCount:1,campaignCount:1,expenses:[{id:'00000000-0000-0000-0000-000000000001',title:'QA expense',category:'hosting',amount_cents:1234,start_date:'2026-01-01'}],drafts:[{id:'00000000-0000-0000-0000-000000000002',title:'QA draft',amount_cents:0,start_date:'2026-01-01',end_date:'2026-01-02'}],categories:[{category:'hosting',total:1234}]},at:'2026-01-01T12:00:00Z',source:'QA fixture',sourceStatus:{accounts:'ok',orders:'ok',commercial:'ok',backups:'ok',wallet:'ok',ledger:'ok'},accounts:{total:1,new:1,confirmed:1,backups:0,rows:[]},finance:{orders:1,delivered:1,deliveredInPeriod:1,pending:0,refunded:0,cancelled:0,revenue:100,refundValue:0,buyers:1,rows:[]},commercial:{revision:1,mode:'disabled',emergencyStop:true,approvals:[],campaigns:[],history:[]},economy:{resources:[],wallets:0,ledger:0,rows:[]},series:[{date:'2026-01-01',newUsers:1,revenue:100,orders:1}],backups:[],partial:[]};
for(const page of pages){for(const data of [null,sample,{...sample,telemetry:sampleTelemetry,gameSummary:sampleGame},{...sample,telemetry:{...sampleTelemetry,collection:'not_enabled'}},{sourceStatus:{accounts:'error'},accounts:null,finance:null,economy:null,commercial:null,backups:null,series:[],partial:[]}]){const v=createViews({page,data,authed:!!data,search:''});const out=v.view();assert.ok(typeof out==='string'&&out.length>100,page);assert.ok(!out.includes('NaN'),page);assert.ok(!out.includes('undefined'),page);if(page==='users')assert.ok(typeof v.playerRows()==='string');}}
assert.ok(createViews({page:'game',data:{...sample,telemetry:sampleTelemetry},authed:true,search:''}).view().includes('campaign'));
assert.ok(createViews({page:'users',data:{...sample,telemetry:{...sampleTelemetry,collection:'not_enabled'}},authed:true,search:''}).view().includes('Recolha ainda não ativada'));
assert.ok(createViews({page:'expenses',data:sample,authed:true,search:''}).view().includes('QA expense'));
assert.ok(createViews({page:'drafts',data:sample,authed:true,search:''}).view().includes('QA draft'));
assert.ok(createViews({page:'characters',data:{...sample,telemetry:sampleTelemetry,gameSummary:sampleGame},authed:true,search:''}).view().includes('qa-character'));
assert.ok(createViews({page:'progression',data:{...sample,gameSummary:sampleGame},authed:true,search:''}).view().includes('qa-tutorial'));
assert.ok(createViews({page:'promos',data:sample,authed:true,search:''}).view().includes('QA2026'));
assert.ok(createViews({page:'remote',data:sample,authed:true,search:''}).view().includes('data-liveops-form'));
assert.ok(createViews({page:'liveops',data:sample,authed:true,search:''}).view().includes('QA LiveOps'));
assert.equal(esc('<script>'),'&lt;script&gt;');assert.ok(money(null)==='—');assert.ok(chart({series:[{date:'2026-01-01',revenue:null}]},'revenue','Receita').includes('indisponível'));assert.ok(tab(['A'],null,true).includes('indisponíveis'));assert.ok(tab(['A'],[],true).includes('Sem registos'));
const port=18734, origin='http://127.0.0.1:'+port, child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:String(port),RENDER_EXTERNAL_URL:origin},stdio:['ignore','pipe','pipe']});
try {
 let ready=false;for(let i=0;i<60;i++){try{const r=await fetch(origin+'/healthz');if(r.ok){ready=true;assert.equal((await r.json()).version,'4.0.0-rc.1');break}}catch{}await new Promise(r=>setTimeout(r,100))}
 assert.ok(ready,'server ready');
 const html=await fetch(origin+'/');assert.equal(html.status,200);assert.ok(html.headers.get('content-security-policy').includes("script-src 'self'"));const body=await html.text();assert.ok(body.includes('/assets/app.mjs'));assert.ok(body.includes('id="subnav"'));
 for(const path of ['/assets/theme.css','/assets/ui.mjs','/assets/views.mjs','/assets/app.mjs'])assert.equal((await fetch(origin+path)).status,200,path);
 assert.equal((await fetch(origin+'/assets/../server.mjs')).status,404);
 assert.equal((await fetch(origin+'/api/snapshot',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:'{}'})).status,401);
 assert.equal((await fetch(origin+'/api/snapshot',{method:'POST',headers:{Origin:'https://example.invalid','Content-Type':'application/json'},body:'{}'})).status,403);
 assert.equal((await fetch(origin+'/api/recover',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:'{"email":"invalid"}'})).status,400);
 assert.equal((await fetch(origin+'/api/business',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:'{}'})).status,401);
 assert.equal((await fetch(origin+'/api/business',{method:'POST',headers:{Origin:'https://example.invalid','Content-Type':'application/json'},body:'{}'})).status,403);
}finally{child.kill();await once(child,'exit').catch(()=>{});}
console.log('PASS: 90 menu renders, missing data, charts, static assets and access checks');
