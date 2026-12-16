import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,symlink,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import http from 'node:http';
import {createStaticAssets} from './static-assets.mjs';
test('serves assets, revalidates cache and rejects unsafe paths',async()=>{
 const root=await mkdtemp(join(tmpdir(),'arena-assets-'));
 const base=join(root,'game'),league=join(base,'league');
 let server;
 try{
  await mkdir(join(base,'assets'),{recursive:true});await mkdir(league);
  await writeFile(join(base,'assets','card.png'),'fixture');
  await writeFile(join(league,'league.css'),'body{}');
  await writeFile(join(root,'secret.json'),'private');
  await symlink(join(root,'secret.json'),join(base,'assets','escape.json'));
  const serve=createStaticAssets(base,league);
  server=http.createServer(async(req,res)=>{if(!await serve(req.url,req,res)){res.writeHead(404);res.end()}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  const first=await fetch(origin+'/assets/card.png');assert.equal(first.status,200);assert.equal(await first.text(),'fixture');assert.equal(first.headers.get('content-length'),'7');
  const etag=first.headers.get('etag');assert.ok(etag);
  const cached=await fetch(origin+'/assets/card.png',{headers:{'If-None-Match':etag}});assert.equal(cached.status,304);assert.equal(await cached.text(),'');
  const css=await fetch(origin+'/league.css');assert.equal(css.status,200);assert.equal(css.headers.get('cache-control'),'no-cache');await css.text();
  for(const p of ['/assets/escape.json','/assets/missing.png','/secret.json','/assets/card.txt'])assert.equal((await fetch(origin+p)).status,404);
 }finally{if(server){server.closeAllConnections();await new Promise(resolve=>server.close(resolve))}await rm(root,{recursive:true,force:true})}
});
