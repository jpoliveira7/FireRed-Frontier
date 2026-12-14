import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {resolve,extname} from 'node:path';
import {webkit} from '../.arena-qa/node_modules/playwright/index.mjs';
const root=process.cwd(),out='arena-definitive-webkit',types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.webp':'image/webp','.wasm':'application/wasm','.glb':'model/gltf-binary'};
await mkdir(out,{recursive:true});
const server=createServer(async(req,res)=>{try{const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),path=resolve(root,'.'+pathname);if(!path.startsWith(root+'/'))throw Error('invalid path');const data=await readFile(path);res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','Cache-Control':'no-store'});res.end(data)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const browser=await webkit.launch({headless:true,env:{...process.env,LIBGL_ALWAYS_SOFTWARE:'1'}});
const results=[];
try{
 for(const low of [false,true])for(let index=0;index<19;index++){
  const context=await browser.newContext({viewport:{width:393,height:852},deviceScaleFactor:1,hasTouch:true,serviceWorkers:'block'}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&/shader|webgl|gl_invalid|program error|three\.webgl/i.test(m.text()))errors.push(m.text())});
  const label=String(index).padStart(2,'0')+(low?'-low':'-full');
  try{
   await page.goto(origin+'/qa/arena-definitive-webkit.html?stage='+index+(low?'&low=1':''),{timeout:30000});
   await page.waitForFunction(()=>window.audit6090,{},{timeout:90000});const r=await page.evaluate(()=>window.audit6090);
   assert.ok(!r.error,JSON.stringify(r));assert.equal(r.context,true);assert.equal(r.suspended,false);
   assert.equal(r.errors.length,0);assert.equal(r.glErrors.length,0);assert.equal(errors.length,0,errors.join('\n'));
   for(const q of [r.initial,r.combat,r.adaptive]){assert.ok(q.calls>0&&q.triangles>0);assert.ok(Object.values(q).every(Number.isFinite));}
   assert.ok(r.canvas[0]>0&&r.canvas[1]>0);
   await page.screenshot({path:out+'/'+label+'.png'});await page.evaluate(()=>window.dispose6090());
   results.push({...r,ok:true});console.log(label+' PASS '+r.name+' '+r.combat.calls+' calls');
  }catch(e){results.push({index,low,ok:false,error:String(e),errors});console.error(label+' FAIL '+e);await page.screenshot({path:out+'/'+label+'-failure.png'}).catch(()=>{})}
  finally{await context.close();await writeFile(out+'/results.json',JSON.stringify(results,null,2));}
 }
}finally{await browser.close();await new Promise(r=>server.close(r))}
assert.equal(results.length,38);assert.equal(results.filter(r=>r.ok).length,38,'WebKit renderer audit failed');
