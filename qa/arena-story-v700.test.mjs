import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {books} from '../pokemon-arena/story/content.mjs';
import {extraParts as a} from '../pokemon-arena/story/parts-02-03.mjs';
import {extraParts as b} from '../pokemon-arena/story/parts-04-05.mjs';
import {extraParts as c} from '../pokemon-arena/story/parts-06-07.mjs';
import {extraParts as d} from '../pokemon-arena/story/parts-08-09.mjs';
const html=readFileSync(new URL('../pokemon-arena/story/index.html',import.meta.url),'utf8');
test('campaign retains all 360 chapters',()=>{assert.equal([books,...a,...b,...c,...d].flat().flatMap(b=>b[1]).length,360)});
test('narrative does not spend energy; fresh combat does, completed replay does not',()=>{
 const scene=html.slice(html.indexOf('function scene(id)'),html.indexOf('function paintScene()'));
 assert.doesNotMatch(scene,/payAdventure63\(/);
 const source=html.slice(html.indexOf('function enter481()'),html.indexOf("document.addEventListener('visibilitychange',enter481)"));
 const run=(id,progress,allowed)=>{let paid=0,started=0;const start={disabled:false,click(){started++}},frame={contentDocument:{getElementById(){return start}},focus(){}};
 const get=()=>({classList:{remove(){}},inert:true});
 new Function('frame','ready481','waiting481','active','progress','document','payAdventure63','cleanup','status','$',source+';enter481()')(frame,true,true,{id},progress,{hidden:false,querySelector(){return null}},()=>{paid++;return allowed},()=>{},()=>{},get);
 return {paid,started}};
 assert.deepEqual(run(1,1,true),{paid:1,started:1});assert.deepEqual(run(1,1,false),{paid:1,started:0});assert.deepEqual(run(0,1,false),{paid:0,started:1});
});
test('local illustrated lab, cast, choices and motion accessibility are present',()=>{for(const t of ['function lab70()','function speakerArt70','choice70','next70','prefers-reduced-motion','Competitivo'])assert.ok(html.includes(t),t);assert.doesNotMatch(html,/Iniciação',normal:'Normal',hard:'Difícil'/);});

test('canonical story cast uses explicit portrait sources and original cast keeps fallbacks',()=>{const a=html.indexOf('const portraitSources701='),b=html.indexOf('function cinemaLand',a);assert.ok(a>0&&b>a);const render=new Function('cinemaArtwork',html.slice(a,b)+';return speakerArt70;')(id=>'pokemon/'+id+'.png');for(const who of ['Oak','Birch','Rowan','Maxie','Archie','Cyrus','Maylene','Saturn','Cynthia','Dawn']){const result=render(who,'Olá');assert.match(result,/officialSpeaker701/);assert.match(result,/speakerFallback701/);assert.match(result,/archives\.bulbagarden\.net/)}assert.match(render('Oak','Olá'),/FireRed_LeafGreen_Professor_Oak\.png/);for(const who of ['Nara','Caio','Íris','Lia','Elias','Selene'])assert.match(render(who,'Olá'),/<svg/);assert.match(render('Mew','Olá'),/pokemon\/151\.png/);assert.equal(render('Narrador','Olá'),'')});
