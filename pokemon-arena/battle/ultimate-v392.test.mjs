import assert from 'node:assert/strict';
import fs from 'node:fs';
import './roster-v316.js';
import {choreograph392,ultimateStage392,ultimateProfile392} from './ultimate-v392.mjs';
import {soundRecipe} from './audio-v34.mjs';
const roster=globalThis.ArenaRoster316.ids;
const src=fs.readFileSync(new URL('./engine-v201.mjs',import.meta.url),'utf8');
const table=JSON.parse(src.match(/const ultimate332=Object.freeze\((\{[^\n]+\})\);/)[1]);
assert.equal(Object.keys(table).length,roster.length);
let samples=0;
for(const species of roster){
 const [name,type,signature]=table[species];
 const base={species,name,type,signature,dur:2.8,kind:'super',aim:[2,-2],t:.8};
 assert.equal(ultimateStage392(base),'charge');
 const prof=ultimateProfile392(species,signature,type);
 assert.equal(prof,ultimateProfile392(species,signature,type));
 for(const low of [false,true]){
  let n=0;
  const emit=(p,size,c,a)=>{assert([...p,...size,...c,a].every(Number.isFinite));n++};
  const line=(a,b,c,r)=>{assert([...a,...b,...c,r].every(Number.isFinite));n++};
  for(const [a,shots,hits] of [[base,[],[]],[{...base,t:1.3,launched:true},[{x:0,z:2,vx:2,vz:1,life:1}],[]],[{...base,hit:true},[],[{species,type,signature,kind:'super',actual:true,t:.13,x:2,z:-2}]]]){
   n=0;choreograph392(a,{x:0,z:0},shots,hits,low,emit,line,()=>[1,1,1]);assert(n>0&&n<=(low?17:29));samples++;
  }
  n=0;choreograph392(null,{x:0,z:0},[],[{species,kind:'super',actual:false,t:0}],low,emit,line,()=>[1,1,1]);assert.equal(n,0);
 }
 const sound=soundRecipe('prepare',{species,signature,kind:'super',type});assert(sound.every(x=>Number.isFinite(x.f)&&x.d>0));
}
console.log(roster.length,'ultimates,',samples,'visual cases passed');
