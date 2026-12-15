import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
const html=readFileSync('pokemon-arena/story/index.html','utf8');
const range=html.match(/range=\(n,fn\)=>[^\n]+/)[0];
const atlas=html.slice(html.indexOf('function worldAtlas727(){'),html.indexOf('function parts(){'));
const explore=html.slice(html.indexOf('function explore728(p){'),html.indexOf('function cinemaLand('));
assert.ok(atlas.startsWith('function worldAtlas727')&&explore.startsWith('function explore728'));
const render=new Function('progress',`
 const ${range};
 const places=Array.from({length:9},(_,i)=>'Região '+i);
 const chapters=Array.from({length:360},(_,i)=>({id:i}));
 const count=(start,n)=>Math.max(0,Math.min(n,progress-start));
 const pad=n=>String(n).padStart(2,'0'),esc=String,I=k=>k,meter=(n,max)=>n+'/'+max;
 const btn=(a,t,cls)=>'<button data-act="'+a+'" class="'+cls+'">'+t+'</button>';
 const cinemaSetting=(p,id)=>'bg-'+id%3,cinemaLocations={},cinemaLand=()=>'<div>scene</div>';
 let part=Math.min(8,Math.floor(progress/40)),view=null;
 const show=(page,title,markup)=>view=markup;
 ${atlas}
 ${explore}
 const atlasMarkup=worldAtlas727();
 explore728(part);
 const locationsMarkup=view;
 view=null;explore728(9);
 return {atlasMarkup,locationsMarkup,invalid:view};
`);
for(const progress of [0,39,40,43,319,359,360]){
 test('campaign render at '+progress,()=>{
  const {atlasMarkup,locationsMarkup,invalid}=render(progress);
  assert.equal((atlasMarkup.match(/data-world-state="/g)||[]).length,9);
  assert.equal((atlasMarkup.match(/data-world-state="done"/g)||[]).length,Math.floor(progress/40));
  assert.equal((atlasMarkup.match(/data-world-state="current"/g)||[]).length,progress===360?0:1);
  assert.ok(locationsMarkup.includes('Locais da jornada'));
  const ids=[...locationsMarkup.matchAll(/data-act="c:(\d+)"/g)].map(m=>Number(m[1]));
  assert.ok(ids.length>0&&ids.every(id=>id<=Math.min(progress,359)));
  assert.equal(invalid,null);
 });
}
