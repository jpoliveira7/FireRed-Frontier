import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {execFileSync} from 'node:child_process';
const [source,output,mode]=process.argv.slice(2);
if(!source||!output||mode!=='--candidate'||resolve(source)===resolve(output))throw Error('Use distinct source and candidate output');

let html=await readFile(source,'utf8');
function once(a,b){if(html.split(a).length!==2)throw Error('Expected exactly one integration anchor: '+a.slice(0,120));html=html.replace(a,()=>b);}
const collector=(await readFile(new URL('./telemetry-client-v6.mjs',import.meta.url),'utf8')).replace('export function createTelemetryClient','function createTelemetryClient');
const adapter=await readFile(new URL('./telemetry-game-adapter-v6.js',import.meta.url),'utf8');
once('function installAccount54({id,key,profiles,readParty,readOwned,ensureLocal,reload}){',collector+'\n'+adapter+'\nfunction installAccount54({id,key,profiles,readParty,readOwned,ensureLocal,reload}){');
// Preserve exact Cloud56 origin and legacy account storage keys in the release candidate.
once('const ready=record().then(v=>{session=v}).catch(()=>{blocked=true});','const telemetryV6=(()=>{try{return installTelemetryPreviewV6({getSession:()=>session,base,dialog,cloud56})}catch{return {sync:async()=>{},dispose:()=>{},battle:()=>{},summons:()=>{},step:()=>{}}}})();\n window.ArenaTelemetryV6=telemetryV6;\n const ready=record().then(v=>{session=v;void telemetryV6.sync()}).catch(()=>{blocked=true});');
once('function draw(){\n  el(\'legacy\').hidden=','function draw(){\n  void telemetryV6.sync();\n  el(\'legacy\').hidden=');
once("if(!persist()){save=JSON.parse(snapshot261);reward=xp=globalExp=ballReward=0;","const savedTelemetryV6=persist();if(!savedTelemetryV6){save=JSON.parse(snapshot261);reward=xp=globalExp=ballReward=0;");
once("}showModal("+String.fromCharCode(96)+'<div class="resultheadline',"}if(savedTelemetryV6)window.ArenaTelemetryV6?.battle(mode,matchDraw?'draw':win?'win':'loss',matchElapsed);showModal("+String.fromCharCode(96)+'<div class="resultheadline');
once("let ok=persist();if(!ok)save=JSON.parse(snapshot);clearRank339();","let ok=persist();if(!ok)save=JSON.parse(snapshot);else window.ArenaTelemetryV6?.battle('ranked339',abandon?'quit':outcome,matchElapsed);clearRank339();");
once("return}showSummonReveal22() }\nfunction prepareForest()","return}window.ArenaTelemetryV6?.summons(p.pending);showSummonReveal22() }\nfunction prepareForest()");
once("return}showSummonReveal22()}\nfunction summonDraw22","return}window.ArenaTelemetryV6?.summons(save.summoning22.pending);window.ArenaTelemetryV6?.step('first_summon');showSummonReveal22()}\nfunction summonDraw22");
// Candidate output only. Do not deploy before backup, retention, browser and backend gates.
await mkdir(dirname(output),{recursive:true});await writeFile(output,html);
let i=0;
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
 if(/\bsrc\s*=/.test(m[1]))continue;
 const f=resolve(dirname(output),'inline-'+(++i)+'.js');await writeFile(f,m[2]);execFileSync(process.execPath,['--check',f],{stdio:'inherit'});
}
console.log('PASS: generated release candidate, checked '+i+' inline scripts');
