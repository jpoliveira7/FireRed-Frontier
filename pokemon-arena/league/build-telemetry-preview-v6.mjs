import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {execFileSync} from 'node:child_process';
const [source,output,qaOrigin]=process.argv.slice(2);
if(!source||!output||!qaOrigin||resolve(source)===resolve(output))throw Error('Use separate source, output and QA origin');
const u=new URL(qaOrigin);
if(u.origin!==qaOrigin||u.protocol!=='https:'||!u.hostname.endsWith('.invalid'))throw Error('This build is isolated QA only; use a reserved .invalid hostname');
let html=await readFile(source,'utf8');
function once(a,b){if(html.split(a).length!==2)throw Error('Expected exactly one integration anchor: '+a.slice(0,120));html=html.replace(a,()=>b);}
const collector=(await readFile(new URL('./telemetry-client-v6.mjs',import.meta.url),'utf8')).replace('export function createTelemetryClient','function createTelemetryClient');
const adapter=await readFile(new URL('./telemetry-game-adapter-v6.js',import.meta.url),'utf8');
once('function installAccount54({id,key,profiles,readParty,readOwned,ensureLocal,reload}){',collector+'\n'+adapter+'\nfunction installAccount54({id,key,profiles,readParty,readOwned,ensureLocal,reload}){');
// Never connect this generated fixture to the live League.
once("const base=cloud56?'https://pokemon-arena-cloud56.onrender.com':beta,dbName=cloud56?'arena-cloud56':'arena-session54';","const base='"+qaOrigin+"',dbName='arena-telemetry-v6-qa';");
once("const beta='https://pokemon-arena-league-beta.onrender.com';","const beta='"+qaOrigin+"';");
once('const ready=record().then(v=>{session=v}).catch(()=>{blocked=true});','const telemetryV6=(()=>{try{return installTelemetryPreviewV6({getSession:()=>session,base,dialog,cloud56})}catch{return {sync:async()=>{},dispose:()=>{},battle:()=>{},summons:()=>{},step:()=>{}}}})();\n window.ArenaTelemetryV6=telemetryV6;\n const ready=record().then(v=>{session=v;void telemetryV6.sync()}).catch(()=>{blocked=true});');
once('function draw(){\n  el(\'legacy\').hidden=','function draw(){\n  void telemetryV6.sync();\n  el(\'legacy\').hidden=');
once("if(!persist()){save=JSON.parse(snapshot261);reward=xp=globalExp=ballReward=0;","const savedTelemetryV6=persist();if(!savedTelemetryV6){save=JSON.parse(snapshot261);reward=xp=globalExp=ballReward=0;");
once("}showModal("+String.fromCharCode(96)+'<div class="resultheadline',"}if(savedTelemetryV6)window.ArenaTelemetryV6?.battle(mode,matchDraw?'draw':win?'win':'loss',matchElapsed);showModal("+String.fromCharCode(96)+'<div class="resultheadline');
once("let ok=persist();if(!ok)save=JSON.parse(snapshot);clearRank339();","let ok=persist();if(!ok)save=JSON.parse(snapshot);else window.ArenaTelemetryV6?.battle('ranked339',abandon?'quit':outcome,matchElapsed);clearRank339();");
once("return}showSummonReveal22() }\nfunction prepareForest()","return}window.ArenaTelemetryV6?.summons(p.pending);showSummonReveal22() }\nfunction prepareForest()");
once("return}showSummonReveal22()}\nfunction summonDraw22","return}window.ArenaTelemetryV6?.summons(save.summoning22.pending);window.ArenaTelemetryV6?.step('first_summon');showSummonReveal22()}\nfunction summonDraw22");
// Fixture only: do not modify any existing manifest or deploy the output.
await mkdir(dirname(output),{recursive:true});await writeFile(output,html);
let i=0;
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
 if(/\bsrc\s*=/.test(m[1]))continue;
 const f=resolve(dirname(output),'inline-'+(++i)+'.js');await writeFile(f,m[2]);execFileSync(process.execPath,['--check',f],{stdio:'inherit'});
}
console.log('PASS: generated QA-only game, checked '+i+' inline scripts');
