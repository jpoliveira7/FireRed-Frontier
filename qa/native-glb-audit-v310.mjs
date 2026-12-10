// Audit a user-supplied, lawfully reusable GLB before putting it into the game.
import {readFile} from 'node:fs/promises';
import {findNativeClip} from '../pokemon-arena/battle/native-combat-v310.mjs';
import {coreNativeActions} from '../pokemon-arena/battle/native-models-v310.mjs';
const file=process.argv[2];if(!file)throw Error('Usage: node qa/native-glb-audit-v310.mjs <model.glb> [clip-map.json]');
const bytes=await readFile(file);if(bytes.length<20||bytes.readUInt32LE(0)!==0x46546c67||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length)throw Error('Expected a complete GLB 2.0');
const length=bytes.readUInt32LE(12);if(bytes.readUInt32LE(16)!==0x4e4f534a||20+length>bytes.length)throw Error('Invalid GLB JSON chunk');
const g=JSON.parse(bytes.subarray(20,20+length).toString('utf8')),nodes=g.nodes||[],joints=new Set((g.skins||[]).flatMap(s=>s.joints||[])),map=process.argv[3]?JSON.parse(await readFile(process.argv[3],'utf8')):null;
const clips=(g.animations||[]).map((a,i)=>({name:a.name||'animation_'+i,channels:(a.channels||[]).filter(c=>c.target?.path==='rotation'&&joints.has(c.target.node)).map(c=>nodes[c.target.node]?.name||'#'+c.target.node)}));
const report={file,bytes:bytes.length,joints:joints.size,clips,actions:Object.fromEntries(coreNativeActions.map(k=>[k,findNativeClip(clips,k,map)?.name||null]))};
report.missing=Object.keys(report.actions).filter(k=>!report.actions[k]);
report.duplicateMappings=Object.values(report.actions).filter((x,i,a)=>x&&a.indexOf(x)!==i);
console.log(JSON.stringify(report,null,2));
if(report.missing.length||report.duplicateMappings.length||!joints.size)process.exitCode=2;
// A passing inventory is not visual approval; verify bone coverage and actual motion in WebKit.
