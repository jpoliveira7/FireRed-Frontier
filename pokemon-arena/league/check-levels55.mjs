import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {levelFor} from './adventure55.mjs';
import {roster} from './core.mjs';
const html=readFileSync(process.argv[2],'utf8');
const species=JSON.parse(html.match(/const data=(\[\{"id":331,.*?\]);/)[1]);
const code=['tier','minLevel','xpCost','xpState'].map(name=>{
 const start=html.indexOf('function '+name+'(');
 assert(start>=0);
 let depth=1,end=html.indexOf('{',start)+1;
 while(depth&&end<html.length){
  const c=html[end++];
  if(c==='{')depth++;
  if(c==='}')depth--;
 }
 return html.slice(start,end)
}).join('\n');
const api=runInNewContext(code+'\n;({xpState,xpCost,minLevel})',{},{timeout:2000});
let checks=0;
for(const key of Object.keys(roster)){
 const id=Number(key),d=species.find(x=>x.id===id);
 let floor=0;
 for(let l=api.minLevel(d);l<=60;l++){
  for(const xp of [Math.max(0,floor-1),floor,floor+1]){
   assert.equal(levelFor(id,xp),api.xpState(d,xp).lv,key+' at '+xp);
   checks++;
  }
  floor+=api.xpCost(l);
 }
}
console.log('PASS',Object.keys(roster).length,'species',checks,'XP comparisons');
