// Node 20+: node pokemon-arena/tools/audit-models.mjs [--strict]
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
import {skeletalPose} from '../battle/anatomy-v205.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const source=await readFile(resolve(root,'battle/renderer-v37.mjs'),'utf8');
const block=source.split('config=[')[1]?.split('];let width=')[0];
if(!block)throw Error('Catalogue not found');
const entries=[...block.matchAll(/\{[^{}]+\}/g)].map(([s])=>({id:Number(s.match(/(?:id|"id"):(\d+)/)?.[1]),url:s.match(/(?:url|"url"):['"]([^'"]+)['"]/)?.[1],path:s.match(/(?:path|"path"):['"]([^'"]+)['"]/)?.[1]}));
if(entries.length!==154||new Set(entries.map(e=>e.id)).size!==154||entries.some(e=>!e.id||!(e.url||e.path)))throw Error('Unexpected catalogue coverage');
function canonical(name){return name.replace(/^\d+\s*/,'').replace(/_\d+$/,'').toLowerCase().replace(/^bip001\s*/,'').replace(/[_\s]/g,'').replace(/^([lr])upperarm$/,'$1arm').replace(/^([lr])calf$/,'$1leg')}
function parse(buf){if(buf.length<20||buf.readUInt32LE(0)!==0x46546c67||buf.readUInt32LE(4)!==2||buf.readUInt32LE(16)!==0x4e4f534a)throw Error('Invalid GLB');const n=buf.readUInt32LE(12);if(n>buf.length-20)throw Error('Truncated JSON');return JSON.parse(buf.subarray(20,20+n).toString('utf8'))}
function check(id,j){const nodes=j.nodes||[],joints=[...new Set((j.skins||[]).flatMap(s=>s.joints||[]))],bones=new Set(joints.map(i=>canonical(nodes[i]?.name||'')));
if(id===95)for(const k of [...bones]){const n=Number(/^bone(\d{3})$/.exec(k)?.[1]);if(n>=2&&n<=12)bones.add('spine'+(n-1));else if(n===13)bones.add('head')}
const v=Object.fromEntries(['headX','headY','headZ','tail','spineX','spineY','ear','armL','armR','elbowL','elbowR','lift','lean','roll','breath'].map(k=>[k,.2])),ranges=new Map();
for(const mode of ['idle','move','attack','hit','guard','dodge'])for(const t of [.1,.45,.8]){const angles=new Map();for(const [name,axis,angle] of skeletalPose(id,mode,v,{time:t,age:t,move:mode==='move'?.8:0,phase:t},{ap:t,hitProgress:t,dodgeProgress:t}).bones){if(!bones.has(name.toLowerCase()))continue;const key=name.toLowerCase()+':'+axis;angles.set(key,(angles.get(key)||0)+angle)}for(const [key,value] of angles){const range=ranges.get(key)||[0,0];range[0]=Math.min(range[0],value);range[1]=Math.max(range[1],value);ranges.set(key,range)}}
const moving=new Set([...ranges].filter(([,r])=>r[1]-r[0]>.05).map(([k])=>k.split(':')[0])).size;
const status=joints.length<3?'no-skeleton':id===25||id===16?'special-rig-review':moving<2?'incompatible-rig':'procedural-compatible';
return {joints:joints.length,moving,clips:(j.animations||[]).length,status}}
const prefix='https://raw.githubusercontent.com/huanghdm88/pokemon-3d-models/main/';
async function audit(e,shiny){const url=shiny?'https://raw.githubusercontent.com/Pokemon-3D-api/assets/main/models/opt/shiny/'+e.id+'.glb':e.url||prefix+e.path;for(let attempt=0;attempt<2;attempt++){try{const r=await fetch(url,{signal:AbortSignal.timeout(35000)});if(r.status===404)return {id:e.id,shiny,status:'missing',url};if(!r.ok)throw Error('HTTP '+r.status);const j=parse(Buffer.from(await r.arrayBuffer()));return {id:e.id,shiny,url,...check(e.id,j)}}catch(err){if(attempt===1)return {id:e.id,shiny,url,status:'unverified',error:String(err)}}}}
const queue=entries.flatMap(e=>[false,true].map(shiny=>({e,shiny}))),results=[];
for(let i=0;i<queue.length;i+=6){const batch=queue.slice(i,i+6);results.push(...await Promise.all(batch.map(({e,shiny})=>audit(e,shiny))));console.log('Audited',results.length,'/',queue.length)}
const counts={};for(const r of results)counts[r.status]=(counts[r.status]||0)+1;
await mkdir(resolve(root,'reports'),{recursive:true});await writeFile(resolve(root,'reports/model-audit.json'),JSON.stringify({generated:new Date().toISOString(),species:entries.length,variants:queue.length,counts,results},null,2));console.log(counts);
if(process.argv.includes('--strict')&&results.some(r=>r.status!=='procedural-compatible'))process.exitCode=1;
