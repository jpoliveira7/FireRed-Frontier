import {stat,realpath} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {resolve,relative,isAbsolute,extname,sep} from 'node:path';
import {pipeline} from 'node:stream/promises';
const mime={'.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.json':'application/json','.css':'text/css'};
const inside=(root,file)=>{const rel=relative(root,file);return !!rel&&rel!=='..'&&!rel.startsWith('..'+sep)&&!isAbsolute(rel)};
export function createStaticAssets(assetRoot,leagueRoot){
 return async function staticAsset(route,req,res){
  const special=['/league-view.mjs','/league.css'].includes(route);
  if(!special&&(!/^\/(battle|models|assets)\/[a-zA-Z0-9_./-]+$/.test(route)||route.split('/').some(v=>v==='..'||v==='.')||!Object.hasOwn(mime,extname(route))))return false;
  const root=special?leagueRoot:assetRoot,file=resolve(root,'.'+route);
  if(!inside(root,file))return false;
  let st,target;
  try{const canonicalRoot=await realpath(root);target=await realpath(file);if(!inside(canonicalRoot,target))return false;st=await stat(target);if(!st.isFile())return false}catch{return false}
  const etag='W/"'+st.size.toString(16)+'-'+Math.trunc(st.mtimeMs).toString(16)+'"';
  const headers={'Content-Type':mime[extname(route)],'Cache-Control':special?'no-cache':'public,max-age=3600','X-Content-Type-Options':'nosniff',ETag:etag};
  const match=String(req.headers['if-none-match']||'').split(',').map(v=>v.trim().replace(/^W\//,''));
  if(match.includes('*')||match.includes(etag.replace(/^W\//,''))){res.writeHead(304,headers);res.end();return true}
  res.writeHead(200,{...headers,'Content-Length':st.size});
  try{await pipeline(createReadStream(target),res)}catch{if(!res.destroyed)res.destroy()}
  return true;
 }
}
