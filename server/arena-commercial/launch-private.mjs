// Start the private API and dashboard together on loopback.
import {createCommercialServer} from './server.mjs';
import {createSQLiteStore} from './sqlite-store.mjs';
import {createClient} from './control.mjs';
import {createDashboard} from './dashboard.mjs';
import {resolve} from 'node:path';
const token=process.env.ARENA_ADMIN_TOKEN,password=process.env.ARENA_DASHBOARD_PASSWORD;
if(!token||!password||token===password)throw Error('Two distinct random secrets required');
if(!process.env.ARENA_SQLITE_FILE)throw Error('Private ARENA_SQLITE_FILE required');
const store=createSQLiteStore(resolve(process.env.ARENA_SQLITE_FILE));
const api=createCommercialServer({store,token});
const listen=(s,p)=>new Promise((ok,fail)=>{s.once('error',fail);s.listen(p,'127.0.0.1',ok)});
await listen(api,8787);
const panel=createDashboard({client:createClient({token,base:'http://127.0.0.1:8787'}),password,ledgerFile:process.env.ARENA_LEDGER_FILE});
await listen(panel,8788);
console.log('Private commercial services available on loopback 8787/8788. Ad delivery disabled.');
let stopping=false;async function shutdown(){if(stopping)return;stopping=true;await Promise.all([api,panel].map(s=>new Promise(r=>s.close(r))));store.close();}
process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown);
