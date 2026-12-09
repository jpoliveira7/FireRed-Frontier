// Candidate assets only: do not deploy until rights and browser checks are reviewed.
import {mkdir,writeFile} from 'node:fs/promises';
const ref='4cd12cd19d7e2f83215130b690948871e49178e1';
const base='https://raw.githubusercontent.com/jgyy/redgodot/'+ref+'/godot/assets/models/pokemon/';
const names={14:'KAKUNA',35:'CLEFAIRY',42:'GOLBAT',60:'POLIWAG',77:'PONYTA',81:'MAGNEMITE',82:'MAGNETON',90:'SHELLDER',92:'GASTLY',93:'HAUNTER',96:'DROWZEE',97:'HYPNO',98:'KRABBY',99:'KINGLER',101:'ELECTRODE',102:'EXEGGCUTE',106:'HITMONLEE',108:'LICKITUNG',109:'KOFFING',110:'WEEZING',111:'RHYHORN',113:'CHANSEY',114:'TANGELA',116:'HORSEA',117:'SEADRA',118:'GOLDEEN',119:'SEAKING',124:'JYNX',125:'ELECTABUZZ',126:'MAGMAR',128:'TAUROS',131:'LAPRAS',140:'KABUTO',141:'KABUTOPS',143:'SNORLAX'};
const required=['Idle','Walk','Run','Attack','Special','Charge','Dodge','Hurt','Faint','Victory'];
async function audit(id,name){
 const url=base+name+'.glb';try{
 const res=await fetch(url,{signal:AbortSignal.timeout(45000)});if(!res.ok)throw Error('HTTP '+res.status);
 const buf=Buffer.from(await res.arrayBuffer());
 if(buf.length<20||buf.readUInt32LE(0)!==0x46546c67||buf.readUInt32LE(4)!==2||buf.readUInt32LE(16)!==0x4e4f534a)throw Error('Invalid GLB');
 const n=buf.readUInt32LE(12);if(n>buf.length-20)throw Error('Truncated JSON');
 const j=JSON.parse(buf.subarray(20,n+20).toString('utf8')),joints=new Set((j.skins||[]).flatMap(s=>s.joints||[]));
 const clips=(j.animations||[]).map(a=>({name:a.name,rotations:new Set(a.channels.filter(c=>c.target.path==='rotation'&&joints.has(c.target.node)).map(c=>c.target.node)).size}));
 const absent=required.filter(name=>!clips.some(c=>c.name===name&&c.rotations>=2));
 return {id:Number(id),name,url,bytes:buf.length,joints:joints.size,clips,absent,status:joints.size>=3&&!absent.length?'candidate-structural-pass':'candidate-incompatible'};
 }catch(e){return {id:Number(id),name,url,status:'unverified',error:String(e)}}
}
const queue=Object.entries(names),results=[];
for(let i=0;i<queue.length;i+=5){results.push(...await Promise.all(queue.slice(i,i+5).map(e=>audit(...e))));}
const counts={};for(const r of results){counts[r.status]=(counts[r.status]||0)+1;console.log(r.id,r.name,r.status,r.joints||0,r.clips?.length||0)}
console.log('Candidate summary',counts);
await mkdir('pokemon-arena/reports',{recursive:true});await writeFile('pokemon-arena/reports/candidate-rigs.json',JSON.stringify({ref,counts,results,notCovered:[252],rights:'Not cleared; no production integration',visualTests:'Not performed'},null,2));
