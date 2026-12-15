import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {books} from '../pokemon-arena/story/content.mjs';
import {extraParts as a} from '../pokemon-arena/story/parts-02-03.mjs';
import {extraParts as b} from '../pokemon-arena/story/parts-04-05.mjs';
import {extraParts as c} from '../pokemon-arena/story/parts-06-07.mjs';
import {extraParts as d} from '../pokemon-arena/story/parts-08-09.mjs';
const html=readFileSync(new URL('../pokemon-arena/story/index.html',import.meta.url),'utf8');
const x=html.indexOf('const portraitSources701='),y=html.indexOf('function cinemaLand',x);
const {cast702,portraitSources701,render}=new Function('cinemaArtwork',html.slice(x,y)+';return {cast702,portraitSources701,render:speakerArt70}')(id=>'pokemon/'+id+'.png');
test('every campaign speaker has a dedicated vector, canonical portrait or Pokémon artwork',()=>{
 const speakers=new Set([books,...a,...b,...c,...d].flat().flatMap(b=>b[1]).flatMap(c=>[c[1],c[3]]).map(n=>n.trim().toLowerCase()));
 for(const name of speakers)assert.ok(name==='narrador'||name==='mew'||name==='mewtwo'||Object.hasOwn(cast702,name)||Object.hasOwn(portraitSources701,name),name);
 const portraits=Object.keys(cast702).map(name=>render(name,'Olá'));assert.equal(new Set(portraits).size,portraits.length);assert.equal(render('Narrador','Olá'),'');
 for(const p of portraits){assert.match(p,/<svg/);assert.doesNotMatch(p,/undefined|NaN/);assert.match(p,/viewBox="0 0 320 310"/)}
});
