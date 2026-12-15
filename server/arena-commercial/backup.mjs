// Private, validated backup and recovery. Restores always disable delivery.
import {readFile,writeFile,rename,unlink,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createClient} from './control.mjs';
import {normalizePolicy} from './server.mjs';
export function backupDocument(state,now=Date.now()){
 if(!state||!Number.isSafeInteger(state.revision)||state.revision<0||!Number.isSafeInteger(now))throw Error('Invalid state');
 return {schema:1,createdAt:now,sourceRevision:state.revision,policy:normalizePolicy(state.policy)};
}
export function restorePolicy(doc){
 if(!doc||doc.schema!==1||!Number.isSafeInteger(doc.sourceRevision)||doc.sourceRevision<0)throw Error('Invalid backup');
 return normalizePolicy({...normalizePolicy(doc.policy),mode:'disabled',emergencyStop:true,releaseApproved:false,qaApproved:false});
}
export async function exportBackup(client,file){
 const doc=backupDocument(await client('/api/admin/policy'));file=resolve(file);await mkdir(dirname(file),{recursive:true,mode:0o700});
 const tmp=file+'.'+randomUUID()+'.tmp';try{await writeFile(tmp,JSON.stringify(doc,null,2),{flag:'wx',mode:0o600});await rename(tmp,file)}finally{await unlink(tmp).catch(()=>{})}return {saved:true,revision:doc.sourceRevision};
}
export async function restoreBackup(client,file,revision){
 if(!Number.isSafeInteger(revision)||revision<0)throw Error('Invalid revision');
 const raw=await readFile(file,'utf8');if(raw.length>1024*1024)throw Error('Backup too large');
 return client('/api/admin/policy','PUT',{revision,policy:restorePolicy(JSON.parse(raw))});
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const [command,file,rev]=process.argv.slice(2);if(!file||!['export','restore'].includes(command)||command==='restore'&&!/^(0|[1-9]\d*)$/.test(rev||''))throw Error('Usage: backup.mjs export FILE | restore FILE REVISION');
 const c=createClient({base:process.env.ARENA_ADMIN_URL||undefined,token:process.env.ARENA_ADMIN_TOKEN});console.log(JSON.stringify(await (command==='export'?exportBackup(c,file):restoreBackup(c,file,Number(rev))),null,2))}catch(e){console.error(e.message);process.exitCode=1}
}
