const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VERSION=/^[0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6}$/;
const modes=new Set(['campaign','pve','training','infinite','challenge','event','other']);
const outcomes=new Set(['win','loss','draw','quit']);
const rarities=new Set(['common','uncommon','rare','epic','legendary','mythic','other','r','sr','ssr','lr','legend']);
const keys=new Set(['id','session','version','name','detail','outcome','durationMs']);
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
export function validateBatch(body){
 if(!plain(body)||Object.keys(body).length!==1||!Array.isArray(body.events)||body.events.length<1||body.events.length>10||Buffer.byteLength(JSON.stringify(body))>4096)return null;
 const result=[],seen=new Set();
 for(const e of body.events){
  if(!plain(e)||Object.keys(e).some(k=>!keys.has(k))||typeof e.id!=='string'||!UUID.test(e.id)||typeof e.session!=='string'||!UUID.test(e.session)||typeof e.version!=='string'||!VERSION.test(e.version))return null;
  const id=e.id.toLowerCase();if(seen.has(id))return null;seen.add(id);
  const detail=e.detail??'',outcome=e.outcome??'',duration=e.durationMs??null;
  if(typeof detail!=='string'||typeof outcome!=='string'||(duration!==null&&(!Number.isInteger(duration)||duration<0||duration>14400000)))return null;
  switch(e.name){
   case 'session_start':if(detail||outcome||duration!==null)return null;break;
   case 'session_end':if(detail||outcome||duration===null)return null;break;
   case 'battle_end':if(!modes.has(detail)||!outcomes.has(outcome))return null;break;
   case 'summon_result':if(detail||!rarities.has(outcome)||duration!==null)return null;break;
   case 'onboarding_step':if(!['start','tutorial','first_battle','first_summon','complete'].includes(detail)||outcome||duration!==null)return null;break;
   default:return null;
  }
  result.push({id,session:e.session.toLowerCase(),version:e.version,name:e.name,detail,outcome,duration});
 }
 return result;
}
export async function telemetryHttp({db,uid,method,route,body,approved,enabled=false,limit}){
 const respond=(status,value)=>({status,value});
 const withdrawal=route==='/api/telemetry/consent'&&method==='POST'&&plain(body)&&Object.keys(body).length===1&&body.enabled===false;
 if(!enabled&&!withdrawal)return respond(503,{error:'Estatísticas indisponíveis'});
 if(!approved||!Number.isSafeInteger(uid)||uid<1)return respond(403,{error:'Acesso inválido'});
 if(!limit('telemetry:'+uid,20))return respond(429,{error:'Limite de pedidos'});
 try{
  if(route==='/api/telemetry/consent'&&method==='GET'){
   const row=await db.prepare('SELECT enabled FROM telemetry_consent_v6 WHERE uid=?').get(uid);
   return respond(200,{enabled:row?.enabled===true});
  }
  if(route==='/api/telemetry/consent'&&method==='POST'){
   if(!plain(body)||Object.keys(body).length!==1||typeof body.enabled!=='boolean')return respond(400,{error:'Preferência inválida'});
   await db.exec('BEGIN');
   try{
    await db.prepare('INSERT INTO telemetry_consent_v6(uid,enabled) VALUES(?,?) ON CONFLICT(uid) DO UPDATE SET enabled=excluded.enabled,changed_at=now()').run(uid,body.enabled);
    if(!body.enabled)await db.prepare('DELETE FROM telemetry_events_v6 WHERE uid=?').run(uid);
    await db.exec('COMMIT');
   }catch(e){await db.exec('ROLLBACK');throw e}
   return respond(200,{enabled:body.enabled});
  }
  if(route!=='/api/telemetry/events'||method!=='POST')return respond(405,{error:'Método inválido'});
  const events=validateBatch(body);if(!events)return respond(400,{error:'Eventos inválidos'});
  await db.exec('BEGIN');
  try{
   const consent=await db.prepare('SELECT enabled FROM telemetry_consent_v6 WHERE uid=? FOR UPDATE').get(uid);
   if(consent?.enabled!==true){await db.exec('ROLLBACK');return respond(403,{error:'Recolha não autorizada'})}
   let accepted=0;
   for(const e of events){const r=await db.prepare('INSERT INTO telemetry_events_v6(event_id,uid,session_id,version,name,detail,outcome,duration_ms) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(event_id) DO NOTHING').run(e.id,uid,e.session,e.version,e.name,e.detail,e.outcome,e.duration);accepted+=r.changes}
   await db.exec('COMMIT');return respond(200,{accepted});
  }catch(e){await db.exec('ROLLBACK');throw e}
 }catch{return respond(503,{error:'Estatísticas indisponíveis'})}
}
export const isTelemetryRoute=route=>route==='/api/telemetry/consent'||route==='/api/telemetry/events';
