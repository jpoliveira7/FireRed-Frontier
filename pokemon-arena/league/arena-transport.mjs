// Explicit cross-origin transport for the Legends client. Never trust client progression.
const approved=new Set(['https://pokemon-arena-legends.onrender.com']);
if(process.env.ARENA_CLIENT_ORIGIN){const u=new URL(process.env.ARENA_CLIENT_ORIGIN);if(u.protocol!=='https:'||u.origin!==process.env.ARENA_CLIENT_ORIGIN)throw Error('Invalid Arena client origin');approved.add(u.origin)}
export const integrated=req=>approved.has(req.headers.origin);
export function sessionToken(req){
 if(integrated(req)){
  const bearer=/^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization||'')?.[1];
  if(bearer)return bearer;
  const protocols=String(req.headers['sec-websocket-protocol']||'').split(',').map(p=>p.trim());
  if(req.headers.upgrade?.toLowerCase()==='websocket'&&protocols.includes('arena-v1'))return protocols.map(p=>/^bearer\.([a-f0-9]{64})$/.exec(p)?.[1]).find(Boolean);
  return undefined;
 }
 return /\bleague=([a-f0-9]{64})\b/.exec(req.headers.cookie||'')?.[1];
}
export function arenaCors(req,res,route){
 if(!integrated(req)||!(route.startsWith('/api/')||route==='/health'))return false;
 res.setHeader('Access-Control-Allow-Origin',req.headers.origin);
 res.setHeader('Vary','Origin');
 if(req.method!=='OPTIONS')return false;
 const method=req.headers['access-control-request-method'];
 const headers=String(req.headers['access-control-request-headers']||'').toLowerCase().split(',').map(s=>s.trim()).filter(Boolean);
 if(!['GET','POST'].includes(method)||headers.some(h=>!['authorization','content-type'].includes(h))){res.writeHead(403);res.end();return true}
 res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS');
 res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');
 res.setHeader('Access-Control-Max-Age','600');res.writeHead(204);res.end();return true;
}
export function arenaProtocol(protocols,req){return integrated(req)?(protocols.has('arena-v1')?'arena-v1':false):(protocols.values().next().value||false)}
