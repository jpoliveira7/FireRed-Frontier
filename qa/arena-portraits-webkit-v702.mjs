import {webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
const browser=await webkit.launch();
try{
 const page=await browser.newPage({...devices['iPhone 15'],viewport:{width:393,height:852}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/story/index.html',{waitUntil:'domcontentloaded'});
 await page.locator('button[data-act="c:0"]').first().click();
 await page.locator('.officialSpeaker701').waitFor();
 await page.route('https://**/*',route=>route.abort());
 const oak=page.locator('.officialSpeaker701 img');
 await oak.evaluate(img=>img.decode());
 await page.waitForFunction(()=>document.querySelector('.officialSpeaker701 img')?.classList.contains('ok'));
 assert.ok(await oak.evaluate(img=>img.complete&&img.naturalWidth>0),'Oak image failed');
 await page.locator('button[data-act="next"]').first().click();
 await page.locator('.original702 svg').waitFor();
 assert.equal(await page.locator('.original702 svg').count(),1);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow');
 assert.deepEqual(errors,[]);
 console.log('iPhone 15 WebKit: Oak, Nara, viewport and script checks passed');
 await page.screenshot({path:'arena-portrait-webkit.png'});
 const names=['oak','birch','rowan','maxie','archie','cyrus','maylene','saturn','cynthia','dawn'];
 const source=await (await import('node:fs/promises')).readFile('pokemon-arena/story/index.html','utf8');
 const paths=JSON.parse(source.match(/const portraitSources701=(\{[^;]+\});/)[1]);
 for(const name of names){
  const result=await page.evaluate(async url=>{const img=new Image();img.referrerPolicy='no-referrer';img.src=url;try{await Promise.race([img.decode(),new Promise((_,r)=>setTimeout(()=>r(Error('timeout')),12000))]);return img.naturalWidth>0}catch{return false}},'http://127.0.0.1:8765/story/portraits/'+paths[name]);
  assert.ok(result,'Canonical image failed: '+name);
 }
}finally{await browser.close()}
