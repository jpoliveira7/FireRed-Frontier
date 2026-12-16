// Render preview. The API remains private; only the authenticated dashboard is exposed.
import {randomBytes} from 'node:crypto';
import {createCommercialServer} from './server.mjs';
import {createSQLiteStore} from './sqlite-store.mjs';
import {createSupabaseStore} from './supabase-store.mjs';
import {createClient} from './control.mjs';
import {createDashboard} from './dashboard.mjs';
import {resolveDelivery,gameOrigin} from './delivery-rc.mjs';
import {resolveAdsterra} from './adsterra-candidate.mjs';
const password=process.env.ARENA_DASHBOARD_PASSWORD;
if(!process.env.RENDER_EXTERNAL_URL)throw Error('Render URL required');
const token=randomBytes(48).toString('base64url');
const key=process.env.ARENA_SUPABASE_SECRET_KEY;
const persistent=Boolean(key);
const store=persistent?createSupabaseStore({url:'https://zwjlhjawzzptszuirdqg.supabase.co',key}):createSQLiteStore(process.env.ARENA_SQLITE_FILE||'/tmp/arena-commercial/policy.db');
if(persistent)await store.read();
const api=createCommercialServer({store,token});
const listen=(s,p,host)=>new Promise((ok,fail)=>{s.once('error',fail);s.listen(p,host,ok)});
await listen(api,0,'127.0.0.1');
// With no configured password, generate a fresh inaccessible credential; the public API stays disabled.
const allowedGameOrigin=gameOrigin(process.env.ARENA_GAME_ORIGIN);
const deliveryAuthorized=persistent&&Boolean(allowedGameOrigin)&&process.env.ARENA_DELIVERY_AUTHORIZED==='true';
let adsterraApproval=null;try{adsterraApproval=JSON.parse(process.env.ARENA_ADSTERRA_APPROVAL||'null')}catch{}
const panel=createDashboard({adsterraDelivery:()=>resolveAdsterra({store,authorized:deliveryAuthorized,approval:adsterraApproval}),delivery:()=>resolveDelivery({store,authorized:deliveryAuthorized}),allowedGameOrigin,client:createClient({token,base:'http://127.0.0.1:'+api.address().port}),password:persistent&&password?password:randomBytes(48).toString('base64url'),publicOrigin:process.env.RENDER_EXTERNAL_URL});
await listen(panel,Number(process.env.PORT||10000),'0.0.0.0');
console.log(deliveryAuthorized?'Arena commercial candidate ready; policy controls delivery':'Arena commercial preview ready; delivery disabled');
let stopping=false;async function shutdown(){if(stopping)return;stopping=true;await Promise.all([api,panel].map(s=>new Promise(r=>s.close(r))));store.close()}
process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown);
