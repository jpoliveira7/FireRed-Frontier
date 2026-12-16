import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {webkit,chromium} from '../.arena-qa/node_modules/playwright/index.mjs';
const game=await readFile('pokemon-arena/game.html','utf8');
await import('../pokemon-arena/battle/roster-v316.js');
const roster=globalThis.ArenaRoster316;
assert.deepEqual(roster.odds(),{R:58,SR:28,SSR:10,LR:3,LEGEND:1});
assert.ok(game.includes("LR:'Premier Ball'"));
assert.ok(!game.includes("LR:'Elite Ball'"));
for(const legendId of [150,151,384]){
 for(const [roll,rank] of [[0,'LEGEND'],[.01,'LR'],[.04,'SSR'],[.14,'SR'],[.42,'R'],[.999,'R']]){
  let seq=[roll,0];const d=roster.draw({count:1,legendId,random:()=>seq.shift()??0});
  assert.equal(d.result[0].rank,rank);
  assert.equal(roster.byId(d.result[0].id).rank,rank);
  assert.ok(roster.bannerPool(legendId).some(p=>p.id===d.result[0].id));
 }
 const guaranteed=roster.draw({count:1,pity:99,legendId,random:()=>.99});
 assert.equal(guaranteed.result[0].id,legendId);assert.equal(guaranteed.pity,0);
 const multi=roster.draw({count:10,legendId,random:()=>.99});
 assert.deepEqual(multi.result.map(x=>x.rank),[...Array(9).fill('R'),'SR']);
}
assert.ok(game.includes("video.src='forest-223.mp4?v=388000'"));
assert.ok(!game.includes('function summonBallConfig3862'));
const {stat}=await import('node:fs/promises');
assert.ok((await stat('pokemon-arena/forest-223.mp4')).size>1024);
const start=game.indexOf('function prepareForest(){'),end=game.indexOf('function ascensionText360',start);
assert.ok(start>=0&&end>start);
const code=game.slice(start,end);
const stubs=`
let save={sound:false,fxVolume:0,balls:220,summoning22:{pending:[]}},summonTimer22,summonBusy22=false,reduce=false,canSave=true,closed=false,repeated=0,forestMovie=null;
const $=id=>document.getElementById(id),R316={has:()=>true},byId=id=>({n:'Pokémon '+id,t:'Fogo'});
const validIV372=()=>false,ivRank372=()=>'',ivQuality=()=>0,profile=()=>{},renderLobby=()=>{},showSummons=()=>{$('overlay').classList.remove('on')},closeModal=()=>{closed=true;showSummons()},persist=()=>canSave,pausedContent316=()=>{},showSaveWarning=()=>{},summonDraw22=n=>{repeated=n},directorReduced=()=>reduce;
const art='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><circle cx="50" cy="50" r="44" fill="gold"/></svg>');
const homeArtURL=()=>art,hdArtURL=()=>art,asset=async u=>u;
function showModal(html){$('modal').innerHTML=html;$('overlay').classList.add('on')}
window.fixture=(ranks,first=false,quiet=false)=>{reduce=quiet;closed=false;canSave=true;save.firstSummonPending53=first;save.summoning22.pending=ranks.map((rank,i)=>({rank,id:i+1,shiny:i===1,duplicate:false}));$('menu').inert=first;forestMovie=null;if(!quiet){forestMovie=document.createElement('video');forestMovie.play=()=>Promise.resolve();forestMovie.pause=()=>{};forestMovie.load=()=>{};}showSummonReveal22()};
window.statusQA=()=>({pending:save.summoning22.pending.length,balls:save.balls,closed,first:save.firstSummonPending53,busy:summonBusy22});
`;
const ranks=['R','SR','SSR','LR','LEGEND'];
for(const engine of [webkit,chromium]){
 const browser=await engine.launch();
 try{
  for(const [width,height] of [[393,852],[852,393]]){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:3,hasTouch:true});
   const errors=[];page.on('pageerror',e=>errors.push(String(e)));
   await page.setContent('<style>html,body{margin:0;width:100%;height:100%;background:#102030}#overlay,#modal,.grove{position:absolute;inset:0}#overlay:not(.on){display:none}</style><div id="menu"></div><div id="overlay"><div id="modal"></div></div>');
   await page.addScriptTag({content:stubs+code});
   const host=page.locator('.grove');
   for(const rank of ranks){
    await page.evaluate(r=>window.fixture([r]),rank);
    await host.locator('video').waitFor({state:'attached'});
    await host.locator('video').evaluate(v=>v.dispatchEvent(new Event('ended')));
    await host.locator('#done:not([disabled])').waitFor({timeout:12000});
    assert.equal(await host.locator('article.visible strong').textContent(),rank);
    await host.locator('#done').click();assert.equal((await page.evaluate(()=>statusQA())).pending,0);
   }
   await page.evaluate(r=>fixture([...r,...r]),ranks);
   await host.locator('#skip').click();
   await host.locator('#done:not([disabled])').waitFor();assert.equal(await host.locator('article.visible').count(),10);
   await host.locator('#done').click();
   await page.evaluate(()=>fixture(['LR']));
   await host.locator('video').evaluate(v=>v.dispatchEvent(new Event('error')));
   await host.locator('#done:not([disabled])').waitFor();
   assert.equal(await host.locator('article.visible').count(),1);
   await host.locator('#done').click();assert.equal((await page.evaluate(()=>statusQA())).pending,0);
   await page.evaluate(()=>fixture(['LR'],true,false));
   await host.locator('#skip').click();
   await host.locator('#done:not([disabled])').waitFor();
   await host.locator('#done').click();assert.equal((await page.evaluate(()=>statusQA())).closed,true);
   await page.evaluate(()=>fixture(['LR'],true,true));
   await host.locator('#done:not([disabled])').waitFor();assert.equal(await host.locator('#again').isVisible(),false);
   await host.locator('#done').click();const status=await page.evaluate(()=>statusQA());assert.equal(status.pending,0);assert.equal(status.closed,true);assert.equal(status.balls,220);
   assert.deepEqual(errors,[]);await page.close();console.log(engine.name(),width,height,'classic video reveal, five rarities, ten-draw skip, first-summon reduced motion passed');
  }
 }finally{await browser.close()}
}
