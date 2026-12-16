import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createViews} from './assets/views.mjs';
import {esc,chart,tab,money,num,pct} from './assets/ui.mjs';
import {groups,menus,moduleFor,findMenus,csvText,reportRows,businessMetrics} from './assets/workspace.mjs';
assert.equal(menus.length,21);
assert.equal(new Set(menus.map(m=>m[0])).size,21);
assert.equal(new Set(groups.flatMap(g=>g[3])).size,21);
assert.equal(findMenus('configuracao')[0][0],'remote');
assert.equal(findMenus('negocio').length,5);
assert.equal(findMenus('impossivel___').length,0);
assert.equal(moduleFor('promos'),'liveops');
assert.equal(csvText([]),'');
const csvCheck=csvText([{description:'  =1+1',value:-5},{description:'a"b',other:'@formula'}]);
assert.ok(csvCheck.includes("'  =1+1"));assert.ok(csvCheck.includes('"-5"'));assert.ok(csvCheck.includes('a""b'));assert.ok(csvCheck.includes("'@formula"));assert.ok(csvCheck.includes('"other"'));
assert.equal(num(NaN),'—');assert.equal(money(Infinity),'—');assert.equal(pct(1,0),'—');
assert.ok(chart({series:[{date:'2026-01-01',revenue:null},{date:'2026-01-02',revenue:100}]},'revenue','Receita').includes('Dias sem dados omitidos'));
const sampleTelemetry={collection:'enabled',events:6,dau:1,wau:1,mau:1,active:1,battles:2,wins:1,quits:1,summons:1,errors:0,avgSessionMs:120000,daily:[{date:'2026-01-01',active:1}],retention:[{day:1,eligible:2,returned:1}],modes:[{mode:'campaign',battles:2,wins:1,quits:1}],rarities:[{rarity:'rare',total:1}]};
const sampleGame={collection:'enabled',battleStarts:3,battleEnds:2,completed:1,wins:1,quits:1,avgBattleMs:120000,characterCoverage:2,bannerCoverage:1,characters:[{id:'qa-character',uses:2,wins:1,completed:1,quits:1}],banners:[{id:'qa-banner',results:1,high_rarity:0}],progression:[{step:'qa-tutorial',players:1,events:1}],versions:[{version:'1.0.0',players:1,errors:0}],daily:[{date:'2026-01-01',battles:2,summons:1}]};
import {createSessions} from './sessions.mjs';
let time=100000;
const sessions=createSessions({clock:()=>time,capacity:2,idle:1800000,absolute:28800000});
const auth={access_token:'qa-access',refresh_token:'qa-refresh',expires_in:120};
const sid=sessions.create(auth);
assert.match(sid,/^[A-Za-z0-9_-]{43}$/);
assert.equal(await sessions.access(sid,()=>{throw Error('unexpected refresh')}),'qa-access');
assert.equal(await sessions.access('qa-access',async()=>auth),null);
let renewals=0;time+=61000;
const renewal=async token=>{assert.equal(token,'qa-refresh');renewals++;await Promise.resolve();return {...auth,access_token:'qa-renewed',refresh_token:'qa-refresh-2'}};
assert.deepEqual(await Promise.all([sessions.access(sid,renewal),sessions.access(sid,renewal)]),['qa-renewed','qa-renewed']);
assert.equal(renewals,1);
time+=1800001;assert.equal(await sessions.access(sid,renewal),null);
const sid2=sessions.create(auth);assert.ok(sessions.remove(sid2));assert.equal(sessions.get(sid2),null);
const a1=sessions.create(auth),a2=sessions.create(auth);assert.ok(a1&&a2);assert.equal(sessions.create(auth),null);
time+=28800001;assert.equal(sessions.get(a1),null);
const sid3=sessions.create(auth);time+=61000;assert.equal(await sessions.access(sid3,async()=>null),null);
import {createRememberCodec,createRestorer,REMEMBER_SECONDS} from './remember.mjs';
let clockNow=100000;
const testKey='ab'.repeat(32),clock=()=>clockNow,codec=createRememberCodec(testKey,clock),deadline=clockNow+REMEMBER_SECONDS*1000;
assert.equal(createRememberCodec(''),null);
const sealed=codec.seal('qa-refresh-secret',deadline);
assert.ok(sealed&&!sealed.includes('qa-refresh-secret'));
assert.deepEqual(codec.open(sealed),{refresh:'qa-refresh-secret',deadline});
assert.equal(createRememberCodec('cd'.repeat(32),clock).open(sealed),null);
const tampered=Buffer.from(sealed,'base64url');tampered[15]^=1;assert.equal(codec.open(tampered.toString('base64url')),null);
assert.equal(codec.seal('qa',deadline+1),null);
let restoreCalls=0;
const restoredSessions=createSessions({clock});
const restorer=createRestorer({codec,sessions:restoredSessions,clock,renew:async token=>{assert.equal(token,'qa-refresh-secret');restoreCalls++;return {access_token:'qa-restored',refresh_token:'qa-next',expires_in:3600}}});
const [restoredA,restoredB]=await Promise.all([restorer.restore(sealed),restorer.restore(sealed)]);
assert.ok(restoredA);assert.equal(restoredA,restoredB);assert.equal(restoreCalls,1);
assert.equal(restoredSessions.get(restoredA).rememberUntil,deadline);
assert.equal(await restoredSessions.access(restoredA,async()=>null),'qa-restored');
const rotated=codec.seal('qa-next',deadline);
const restartSessions=createSessions({clock});
const restartRestorer=createRestorer({codec:createRememberCodec(testKey,clock),sessions:restartSessions,clock,renew:async token=>{assert.equal(token,'qa-next');return {access_token:'qa-restart',refresh_token:'qa-next2',expires_in:3600}}});
const restartId=await restartRestorer.restore(rotated);assert.equal(await restartSessions.access(restartId,async()=>null),'qa-restart');
const revocable=codec.seal('qa-revocable',deadline);let finishRenew;
const pendingRestorer=createRestorer({codec,sessions:restoredSessions,clock,renew:()=>new Promise(resolve=>{finishRenew=resolve})});
const pendingRestore=pendingRestorer.restore(revocable);pendingRestorer.forget(revocable);
finishRenew({access_token:'qa-revoked-access',refresh_token:'qa-revoked-refresh',expires_in:3600});
assert.equal(await pendingRestore,null);assert.equal(await pendingRestorer.restore(revocable),null);
const two=codec.seal('qa-other-device',deadline);
const otherRestorer=createRestorer({codec,sessions:restoredSessions,clock,renew:async()=>({access_token:'qa-other-access',refresh_token:'qa-other-refresh',expires_in:3600})});
const deviceId=await otherRestorer.restore(two);otherRestorer.forget(revocable);assert.equal(await otherRestorer.restore(two),deviceId);
otherRestorer.forget(two);await Promise.resolve();assert.equal(await otherRestorer.restore(two),null);assert.equal(restoredSessions.get(deviceId),null);
clockNow=deadline;assert.equal(codec.open(sealed),null);assert.equal(await restorer.restore(sealed),null);
const sampleNative={...sampleTelemetry,source:'Cloud56 native telemetry v6',completed:1,avgBattleMs:2000,progression:[{step:'first_summon',players:1,events:1}],rarities:[{rarity:'ssr',total:1}],daily:[{date:'2026-01-01',active:1,battles:2,summons:1}]};
delete sampleNative.retention;
const pages=['home','users','analytics','businessReport','finance','ads','expenses','drafts','economy','summons','game','characters','progression','liveops','notifications','events','rewards','promos','remote','diagnostics','security'];
const sampleCloud={source:'QA only',accounts:4,linkedEmails:0,saves:4,observedPlayers:4,recentSaves:4,savedRevisions:0,matches:0,ranked:0,eligibleRanked:0,draws:0,interruptions:0,leagueCoins:0,leagueTickets:0,shopMovements:0,saveRows:[{uid:1,revision:1,updated:1767225600000}],daily:[{date:'2026-01-01',matches:0,latestSaves:1}]};
const sample={cloud:sampleCloud,liveops:{delivery:'not_connected',counts:{draft:1,reviewed:0,archived:0,upcoming:1},items:[{id:'00000000-0000-0000-0000-000000000003',kind:'promo',title:'QA LiveOps',starts_on:'2026-12-16',ends_on:'2026-12-20',state:'draft',revision:1,payload:{code:'QA2026',resource:'credits',quantity:1,limit:10},history:[{revision:1,action:'create',at:'2026-12-16T00:00:00Z'}]}]},business:{expenseTotal:1234,expenseCount:1,campaignCount:1,expenses:[{id:'00000000-0000-0000-0000-000000000001',title:'QA expense',category:'hosting',amount_cents:1234,start_date:'2026-01-01'}],drafts:[{id:'00000000-0000-0000-0000-000000000002',title:'QA draft',amount_cents:0,start_date:'2026-01-01',end_date:'2026-01-02'}],categories:[{category:'hosting',total:1234}]},at:'2026-01-01T12:00:00Z',source:'QA fixture',sourceStatus:{cloud:'ok',accounts:'ok',orders:'ok',commercial:'ok',backups:'ok',wallet:'ok',ledger:'ok'},accounts:{total:1,new:1,confirmed:1,backups:0,rows:[]},finance:{orders:1,delivered:1,deliveredInPeriod:1,pending:0,refunded:0,cancelled:0,revenue:100,refundValue:0,buyers:1,rows:[]},commercial:{revision:1,mode:'disabled',emergencyStop:true,approvals:[],campaigns:[],history:[]},economy:{resources:[],wallets:0,ledger:0,rows:[]},series:[{date:'2026-01-01',newUsers:1,revenue:100,orders:1}],backups:[],partial:[]};
assert.deepEqual(pages.slice().sort(),menus.map(m=>m[0]).sort());
assert.equal(reportRows('promos',sample).length,1);assert.equal(reportRows('events',sample).length,0);assert.equal(reportRows('characters',sample),null);assert.equal(reportRows('characters',{gameSummary:sampleGame})[0].id,'qa-character');assert.equal(reportRows('diagnostics',sample).length,Object.keys(sample.sourceStatus).length);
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
assert.ok(createViews({page:'home',data:sample,authed:true,search:''}).view().includes('Contas do jogo'));
const playerFixture={...sample,cloud:{...sampleCloud,saveRows:[{uid:1,revision:1,updated:1767225600000},{uid:42,revision:3,updated:1767225601000},{uid:9,revision:2,updated:1767225602000}]}};
const playerView=createViews({page:'users',data:playerFixture,authed:true,search:''});
assert.ok(playerView.view().includes('Player Control'));
assert.ok(playerView.cloudPlayerRows('42').includes('Cloud56 #42'));
const detailedPlayer=createViews({page:'users',data:{...playerFixture,cloudPlayers:{42:{coins:123,tickets:0,emailVerified:true,savedRevisions:2,matches:1,ranked:1,inventoryCount:1,inventory:[{item:'qa-avatar',source:'qa',acquired:1767225600000}],equipped:[{kind:'avatar',item:'qa-avatar'}],seasons:[{season:'2026-01',rating:1234,points:10,best:20,wins:1,losses:0,draws:0,streak:1,best_streak:1}],recentMatches:[{finished:1767225600000,ranked:1,outcome:'win'}]}}},authed:true,search:''});
assert.ok(detailedPlayer.cloudPlayerRows('42').includes('123'));
assert.ok(detailedPlayer.cloudPlayerRows('42').includes('Verificado'));
assert.ok(detailedPlayer.cloudPlayerRows('42').includes('Últimas partidas PvP'));
assert.ok(detailedPlayer.cloudPlayerRows('42').includes('qa-avatar'));
assert.ok(detailedPlayer.cloudPlayerRows('42').includes('Progressão competitiva'));
assert.ok(detailedPlayer.cloudPlayerRows('42').includes('Vitória'));
assert.ok(playerView.cloudPlayerRows('42').includes('Fonte indisponível ou por ativar'));
const reviewView=createViews({page:'users',data:{...playerFixture,reviews:{42:[{actor:'qa-actor',decision:'review',category:'support',created_at:'2026-01-01T00:00:00Z'}]}},authed:true,search:''});
assert.ok(reviewView.cloudPlayerRows('42').includes('Em análise'));
assert.ok(reviewView.cloudPlayerRows('42').includes('data-review-uid="42"'));
assert.ok(!playerView.cloudPlayerRows('42').includes('data-review-uid="42"'));
assert.ok(!playerView.cloudPlayerRows('42').includes('Cloud56 #1'));
assert.ok(playerView.cloudPlayerRows('777').includes('Nenhum jogador encontrado'));
assert.ok(playerView.cloudPlayerRows('','id').indexOf('Cloud56 #1')<playerView.cloudPlayerRows('','id').indexOf('Cloud56 #42'));
assert.ok(playerView.cloudPlayerRows('','revision').indexOf('Cloud56 #42')<playerView.cloudPlayerRows('','revision').indexOf('Cloud56 #9'));
assert.ok(!createViews({page:'users',data:playerFixture,authed:false,search:''}).cloudPlayerRows().includes('Cloud56 #42'));
assert.ok(createViews({page:'users',data:sample,authed:true,search:''}).view().includes('Arena Cloud56 · jogadores reais'));
assert.equal(reportRows('users',sample)[0].cloud_id,1);
assert.equal(reportRows('game',sample)[0].matches,0);
assert.equal(reportRows('users',{cloud:{saveRows:[{uid:1,revision:1,updated:'invalid'}]}})[0].updated_utc,null);
const nativeData={...sample,nativeTelemetryState:'available',nativeTelemetry:sampleNative};
assert.equal(reportRows('summons',nativeData)[0].rarity,'ssr');assert.equal(reportRows('progression',nativeData)[0].step,'first_summon');assert.equal(reportRows('summons',{...nativeData,nativeTelemetryState:'unavailable',nativeTelemetry:null}),null);
for(const page of ['home','users','game','summons','progression','diagnostics']){const out=createViews({page,data:nativeData,authed:true,search:''}).view();assert.ok(!out.includes('NaN'));assert.ok(!out.includes('undefined'));}
assert.ok(createViews({page:'summons',data:nativeData,authed:true,search:''}).view().includes('SSR'));
assert.ok(createViews({page:'progression',data:nativeData,authed:true,search:''}).view().includes('first_summon'));
assert.ok(createViews({page:'users',data:nativeData,authed:true,search:''}).view().includes('Coortes nativas por integrar'));
assert.ok(createViews({page:'game',data:{...sample,nativeTelemetryState:'unavailable'},authed:true,search:''}).view().includes('Telemetria Cloud56 indisponível'));
assert.equal(esc('<script>'),'&lt;script&gt;');assert.ok(money(null)==='—');assert.ok(chart({series:[{date:'2026-01-01',revenue:null}]},'revenue','Receita').includes('indisponível'));assert.ok(tab(['A'],null,true).includes('indisponíveis'));assert.ok(tab(['A'],[],true).includes('Sem registos'));
const port=18734, origin='http://127.0.0.1:'+port, child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:String(port),RENDER_EXTERNAL_URL:origin,ARENA_REMEMBER_KEY:testKey},stdio:['ignore','pipe','pipe']});
try {
 let ready=false;for(let i=0;i<60;i++){try{const r=await fetch(origin+'/healthz');if(r.ok){ready=true;assert.equal((await r.json()).version,'7.0.0-rc.2');break}}catch{}await new Promise(r=>setTimeout(r,100))}
 assert.ok(ready,'server ready');
 const html=await fetch(origin+'/');assert.equal(html.status,200);assert.ok(html.headers.get('content-security-policy').includes("script-src 'self'"));const body=await html.text();assert.ok(body.includes('/assets/app.mjs'));assert.ok(body.includes('id="subnav"'));assert.ok(body.includes('id="menuSearch"'));assert.ok(body.includes('id="openSearch"'));assert.ok(body.includes('id="rememberSession"'));assert.equal((await (await fetch(origin+'/healthz')).json()).rememberAvailable,true);
 for(const path of ['/assets/theme.css','/assets/ui.mjs','/assets/views.mjs','/assets/app.mjs','/assets/workspace.mjs'])assert.equal((await fetch(origin+path)).status,200,path);
 assert.equal((await fetch(origin+'/assets/../server.mjs')).status,404);
 const asset=await fetch(origin+'/assets/app.mjs');const etag=asset.headers.get('etag');assert.ok(etag);
 assert.equal((await fetch(origin+'/assets/app.mjs',{headers:{'If-None-Match':etag}})).status,304);
 assert.equal((await fetch(origin+'/sessions.mjs')).status,404);
 const post=(path,body,contentType='application/json')=>fetch(origin+path,{method:'POST',headers:{Origin:origin,'Content-Type':contentType},body});
 assert.equal((await post('/api/login','{')).status,400);
 assert.equal((await post('/api/login','[]')).status,400);
 assert.equal((await post('/api/login','{}','application/jsonx')).status,403);
 assert.equal((await post('/api/login','x'.repeat(17000))).status,413);
 const logout=await post('/api/logout','{}');assert.equal(logout.status,200);assert.match(logout.headers.get('set-cookie'),/HttpOnly; Secure; SameSite=Strict/);assert.match(logout.headers.get('set-cookie'),/__Host-arena_command_remember=; Path=\/; Max-Age=0/);assert.equal((await fetch(origin+'/remember.mjs')).status,404);
 assert.equal(html.headers.get('strict-transport-security'),'max-age=31536000');
 assert.equal((await fetch(origin+'/api/snapshot',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:'{}'})).status,401);
 assert.equal((await fetch(origin+'/api/snapshot',{method:'POST',headers:{Origin:'https://example.invalid','Content-Type':'application/json'},body:'{}'})).status,403);
 assert.equal((await fetch(origin+'/api/recover',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:'{"email":"invalid"}'})).status,400);
 assert.equal((await fetch(origin+'/api/business',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:'{}'})).status,401);
 assert.equal((await fetch(origin+'/api/business',{method:'POST',headers:{Origin:'https://example.invalid','Content-Type':'application/json'},body:'{}'})).status,403);
}finally{child.kill();await once(child,'exit').catch(()=>{});}
console.log('PASS: 90 menu renders, missing data, charts, static assets, session renewal, remembered session encryption and restart simulation, navigation, exports and access checks');

const financeTest=createViews({page:'finance',data:{...sample,finance:{...sample.finance,previousRevenue:50,previousOrders:1,deliveredBuyers:1,pendingOver24h:0,products:[{resource:'credits',deliveries:1,quantity:10,buyers:1,revenue:100}],rows:[{id:'qa-order-1',resource:'credits',quantity:10,price_cents:100,currency:'eur',status:'delivered',created_at:'2026-01-01T00:00:00Z'},{id:'qa-order-2',resource:'balls',quantity:2,price_cents:100,currency:'eur',status:'pending',created_at:'2026-01-01T00:00:00Z'}]}},authed:true,search:''});
assert.ok(financeTest.view().includes('Vendas por recurso'));assert.ok(financeTest.financeRows('créditos','delivered').includes('Créditos'));assert.ok(!financeTest.financeRows('créditos','delivered').includes('Pokébolas'));assert.ok(financeTest.financeRows('','pending').includes('Pokébolas'));assert.ok(!financeTest.financeRows('','pending').includes('Créditos'));

const econTest=createViews({page:'economy',data:{...sample,economySummary:{resources:[{resource:'credits',balance:20,holders:2,zero_wallets:1,negative_wallets:0,avg_balance:10,max_balance:20,earned:10,spent:3,net:7,previous_net:0}],daily:[{day:'2026-01-01',resource:'credits',earned:10,spent:3,net:7},{day:'2026-01-02',resource:'balls',earned:4,spent:0,net:4}],reasons:[]},economy:{resources:[],rows:[{resource:'credits',delta:10,reason:'earned',created_at:'2026-01-01T00:00:00Z'},{resource:'balls',delta:-2,reason:'spent',created_at:'2026-01-01T00:00:00Z'}]}},authed:true,search:''});
assert.ok(econTest.view().includes('Saúde económica'));assert.ok(econTest.economyDaily('credits').includes('2026-01-01'));assert.ok(!econTest.economyDaily('credits').includes('2026-01-02'));assert.ok(econTest.ledgerRows('all','out').includes('Pokébolas'));assert.ok(!econTest.ledgerRows('all','out').includes('Créditos'));

const adTest=createViews({page:'ads',data:{...sample,adReports:{reports:1,impressions:1000,clicks:20,revenue_cents:200,requests:1200,filled:1000,completed:100,groups:[{provider:'qa-network',placement:'rewarded',impressions:1000,clicks:20,revenue_cents:200}],rows:[]}},authed:true,search:''});assert.ok(adTest.view().includes('qa-network'));assert.ok(adTest.view().includes('data-ad-report'));assert.ok(adTest.view().includes('Relatórios manuais'));assert.ok(!createViews({page:'ads',data:sample,authed:false,search:''}).view().includes('data-ad-report'));

const adRev=createViews({page:'ads',data:{...sample,adReports:{reports:1,impressions:100,clicks:2,revenue_cents:50,groups:[],providers:[{provider:'qa-provider',reports:1,impressions:100,clicks:2,revenue_cents:50}],daily:[{date:'2026-01-01',revenue:50}],rows:[{id:'00000000-0000-0000-0000-000000000001',revision:1,report_date:'2026-01-01',provider:'qa-provider',placement:'rewarded',impressions:100,clicks:2,revenue_cents:50,history:[]}]}},authed:true,search:''});assert.ok(adRev.view().includes('Guardar correção'));assert.ok(adRev.view().includes('Comparação de fornecedores'));assert.ok(adRev.view().includes('Evolução diária da receita'));

const playerAnalyticsQA=createViews({page:'analytics',data:{...sample,playerAnalytics:{todayObserved:2,observed7:3,observed30:4,current:4,previous:3,retained:2,notObservedAgain:1,firstObserved:1,reactivated:1,daily:[{date:'2026-01-01',observed:2,first_observed:1}],cohorts:[{day:7,eligible:2,returned:1}]}},authed:true,search:''});assert.ok(playerAnalyticsQA.view().includes('Retorno observado D1 / D7 / D30'));assert.ok(playerAnalyticsQA.view().includes('Regressos observados'));assert.equal(moduleFor('analytics'),'game');assert.equal(reportRows('analytics',{playerAnalytics:{daily:[{date:'2026-01-01',observed:2}]}}).length,1);

const notificationQA=createViews({page:'notifications',authed:true,search:'',data:{...sample,finance:{...sample.finance,pendingOver24h:2},playerAnalytics:{observed7:1,observed30:2},liveops:{counts:{draft:1},items:[{id:'00000000-0000-0000-0000-000000000001',kind:'notification',title:'QA aviso',starts_on:'2026-01-01',ends_on:'2026-01-02',state:'draft',revision:1,payload:{segment:'all',channel:'in_game',message:'<teste>',delivery:'not_connected'}}]}}});assert.ok(notificationQA.view().includes('Encomendas pendentes'));assert.ok(notificationQA.view().includes('QA aviso'));assert.ok(notificationQA.view().includes('&lt;teste&gt;'));assert.ok(notificationQA.view().includes('Sem envio'));assert.equal(moduleFor('notifications'),'notifications');assert.equal(reportRows('notifications',{liveops:{items:[{kind:'notification',id:'qa'},{kind:'event'}]}}).length,1);

const securityQA=createViews({page:'security',data:{...sample,securityAudit:{total:1,verified:1,operations:0,failed:0,rows:[{actor:'qa-actor',action:'verify',status:200,created_at:'2026-01-01T00:00:00Z'}]},securitySession:{verifiedFactors:0}},authed:true,search:''});assert.ok(securityQA.view().includes('Validação de acesso'));assert.ok(securityQA.view().includes('Fatores verificados'));assert.equal(moduleFor('security'),'security');assert.equal(reportRows('security',{securityAudit:{rows:[{action:'verify'}]}}).length,1);

const biFixture={...sample,sourceStatus:{...sample.sourceStatus,orders:'ok',business:'ok',adReports:'ok'},finance:{...sample.finance,revenue:10000},business:{...sample.business,expenseTotal:4000},adReports:{reports:1,revenue_cents:2000,daily:[]}};
assert.deepEqual(businessMetrics(biFixture),{purchases:10000,advertising:2000,expenses:4000,purchasesLessExpenses:6000,gross:12000,result:8000});assert.equal(businessMetrics({...biFixture,adReports:{reports:0,revenue_cents:null}}).result,null);assert.equal(businessMetrics({...biFixture,sourceStatus:{...biFixture.sourceStatus,business:'error'}}).result,null);assert.equal(businessMetrics({...biFixture,finance:{revenue:0},adReports:{revenue_cents:0},business:{expenseTotal:100}}).result,-100);assert.equal(reportRows('businessReport',biFixture).length,6);assert.ok(createViews({page:'businessReport',data:biFixture,authed:true,search:''}).view().includes('Resultado indicativo consolidado'));assert.equal(moduleFor('businessReport'),'businessReport');

const premiumHome=createViews({page:'home',data:sample,authed:true,search:''}).view();for(const p of ['analytics','businessReport','ads','notifications','security'])assert.ok(premiumHome.includes('data-page="'+p+'"'));const premiumCSS=await readFile(new URL('./assets/theme.css',import.meta.url),'utf8');assert.ok(premiumCSS.includes('data-area="business"'));assert.ok(premiumCSS.includes('safe-area-inset-bottom'));assert.ok(premiumCSS.includes('business-form textarea'));const premiumApp=await readFile(new URL('./assets/app.mjs',import.meta.url),'utf8');assert.ok(premiumApp.includes('navPage===page'));assert.ok(premiumApp.includes('d.auditWarning===true'));const premiumHtml=await readFile(new URL('./index.html',import.meta.url),'utf8');assert.ok(premiumHtml.includes('data-area="home"'));assert.ok(premiumHtml.includes('aria-label="Áreas principais"'));

assert.ok(createViews({page:'analytics',data:{...nativeData,nativeTelemetry:{...nativeData.nativeTelemetry,events:2,avgSessionMs:120000}},authed:true,search:''}).view().includes('2 min'));assert.ok(createViews({page:'analytics',data:{...nativeData,nativeTelemetry:{...nativeData.nativeTelemetry,events:0,avgSessionMs:null}},authed:true,search:''}).view().includes('Sem eventos no período'));

const supportFixture={...sample,betaSupport:{total:1,rows:[{id:'000000000000000000000001',created_at:'2026-01-01T00:00:00Z',category:'bug',message:'<script>QA privado</script>'}]}};
const supportHtml=createViews({page:'notifications',authed:true,search:'',data:supportFixture}).view();
assert.ok(supportHtml.includes('Suporte privado da beta'));assert.ok(supportHtml.includes('&lt;script&gt;QA privado&lt;/script&gt;'));assert.ok(!supportHtml.includes('<script>QA privado</script>'));
assert.ok(!createViews({page:'notifications',authed:false,search:'',data:supportFixture}).view().includes('QA privado'));
assert.ok(createViews({page:'notifications',authed:true,search:'',data:{...sample,betaSupport:{total:0,rows:[]}}}).view().includes('Nenhum relatório privado'));

// Production cloud probe view: never substitute fabricated values for missing data.
for(const [status,label] of [['ok','Operacional'],['degraded','Degradado'],['unavailable','Indisponível']]){
 const output=createViews({page:'diagnostics',data:{...sample,cloudProbe:{status,latencyMs:123,checkedAt:Date.parse('2026-01-01T12:00:00Z')}},authed:true,search:''}).view();
 assert.ok(output.includes('Disponibilidade do servidor'));assert.ok(output.includes(label));assert.ok(output.includes('123 ms'));
}
assert.ok(createViews({page:'diagnostics',data:null,authed:false,search:''}).view().includes('Por consultar'));
