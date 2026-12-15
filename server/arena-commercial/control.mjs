// Private operator console: no browser token or public control panel.
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
export function createClient({base='http://127.0.0.1:8787',token,fetcher=fetch}={}){
 const u=new URL(base);
 if(u.username||u.password||u.search||u.hash||u.pathname!=='/'||!(u.protocol==='https:'||(u.protocol==='http:'&&['127.0.0.1','[::1]','localhost'].includes(u.hostname))))throw Error('Use HTTPS or local loopback');
 if(typeof token!=='string'||token.length<32||token.length>512)throw Error('ARENA_ADMIN_TOKEN required');
 return async(path,method='GET',data)=>{
  if(!['/api/admin/policy','/api/admin/stop','/api/admin/history','/api/admin/health'].includes(path))throw Error('Invalid endpoint');
  const response=await fetcher(new URL(path,u),{method,redirect:'error',headers:{Authorization:'Bearer '+token,...(data===undefined?{}:{'Content-Type':'application/json'})},body:data===undefined?undefined:JSON.stringify(data),signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw Error('Server response '+response.status);
  return response.json();
 };
}
export async function execute(client,args,read=readFile){
 const [command,file,revision,...rest]=args;
 if(rest.length)throw Error('Invalid arguments');
 if(command==='status'&&!file)return client('/api/admin/health');
 if(command==='show'&&!file)return client('/api/admin/policy');
 if(command==='history'&&!file)return client('/api/admin/history');
 if(command==='stop'&&!file)return client('/api/admin/stop','POST');
 if(command==='apply'&&file&&/^(0|[1-9]\d*)$/.test(revision||'')&&Number.isSafeInteger(Number(revision))){
  const raw=await read(file,'utf8');if(raw.length>512*1024)throw Error('Policy too large');
  return client('/api/admin/policy','PUT',{revision:Number(revision),policy:JSON.parse(raw)});
 }
 throw Error('Commands: status | show | history | stop | apply FILE REVISION');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const c=createClient({base:process.env.ARENA_ADMIN_URL||undefined,token:process.env.ARENA_ADMIN_TOKEN});const result=await execute(c,process.argv.slice(2));console.log(JSON.stringify(result,null,2))}
 catch(e){console.error(e.message);process.exitCode=1}
}
