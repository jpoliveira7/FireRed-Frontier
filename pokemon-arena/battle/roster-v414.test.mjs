import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import './roster-v316.js';
import {roster,createFighter,moveCards,typeFactor,attackDamage,TYPE_CHART} from './teams-v27.mjs';
import {motion407,effects407} from './moves-v407.mjs';
import {dexDecimetres405,dimensions405,spacing405} from './size-v405.mjs';
import {choreograph392} from './ultimate-v392.mjs';
import {stats338,damage338} from './balance-v338.mjs';
const approved=globalThis.ArenaRoster316.ids;
const engine=readFileSync(new URL('./engine-v201.mjs',import.meta.url),'utf8');
const ultimate=JSON.parse(engine.match(/const ultimate332=Object\.freeze\((\{[^\n]+\})\)/)[1]);
const styles=new Set(['storm','comet','vortex','slashes','beam','orbit','spiral']);
const finite=x=>assert.ok(Object.values(x).every(Number.isFinite));
const box={x:1,y:1,z:1},p={x:0,z:0},e={x:2,z:2},color=()=>[1,1,1];
const vec=a=>assert.ok(Array.isArray(a)&&a.every(Number.isFinite));
const emit=(a,b,c,w)=>{vec(a);vec(b);assert.ok(Number.isFinite(w)&&w>=0)};
const line=(a,b,c,w)=>{vec(a);vec(b);assert.ok(Number.isFinite(w)&&w>0)};
test('63 unique approved models',()=>{assert.equal(approved.length,63);assert.equal(new Set(approved).size,63);});
for(const id of approved){
 test('roster, cards, ultimate and balance '+id,()=>{
  assert.equal(roster.filter(x=>x.id===id).length,1);
  const f=createFighter(id);assert.ok(f.hp>0&&f.hp===f.max);
  const cards=moveCards(f);assert.equal(cards.length,4);assert.equal(cards.filter(c=>c.kind==='guard').length,1);
  for(const c of cards){assert.ok(c.name&&TYPE_CHART[c.type]&&c.cost>=0&&c.dmg>=0&&c.dur>0);}
  const [name,type,signature]=ultimate[id];assert.ok(name&&TYPE_CHART[type]&&styles.has(signature));
  assert.ok(dexDecimetres405[id]>0);for(const lv of [1,50,100])for(const iv of [0,16,31])finite(stats338(id,lv,Array(6).fill(iv)));
 });
 test('damage and spacing matrix '+id,()=>{
  const f=createFighter(id),[name,type,signature]=ultimate[id];
  const cards=moveCards(f).filter(c=>c.kind!=='guard');
  for(const target of approved){
   const foe=createFighter(target);const a={...f,...stats338(id,50,Array(6).fill(16)),level:50},b={...foe,...stats338(target,50,Array(6).fill(16)),level:50};a.max=a.hp;b.max=b.hp;
   for(const c of cards){const factor=typeFactor(c.type,foe.types),n=attackDamage(c.dmg,f,foe,c.type),d=damage338(c.dmg,a,b,c.type,c.kind!=='rush',factor);assert.ok(Number.isFinite(n)&&Number.isFinite(d));assert.ok(factor===0?n===0&&d===0:n>0&&d>0);}
   const factor=typeFactor(type,foe.types),d=damage338(45,a,b,type,true,factor);assert.ok(factor===0?d===0:Number.isFinite(d)&&d>0);
   const s=spacing405(dimensions405(id,box),dimensions405(target,box));finite(s);assert.ok(s.idle>s.contact);
  }
 });
 test('finite attack and ultimate geometry '+id,()=>{
  for(const c of moveCards(createFighter(id)))for(const t of [0,.25,.5,.75,1]){finite(motion407(c,t,'attack'));effects407({...c,t:c.dur*t},p,e,[],false,emit,line,color);}
  const [name,type,signature]=ultimate[id],a={kind:'super',name,type,signature,species:id,t:1,dur:2.8,aim:[2,2]};
  choreograph392(a,p,[],[],false,emit,line,color);
  choreograph392({...a,launched:true},p,[{x:1,y:1,z:1,vx:1,vz:1,life:.8}],[],false,emit,line,color);
  choreograph392({...a,hit:true},p,[],[{...a,actual:true,x:2,z:2,t:.2}],false,emit,line,color);
 });
}

const identity=JSON.parse(engine.match(/const identity331=Object\.freeze\((\{[^\n]+\})\)/)[1]);
const powerAndGuard=Function(engine.slice(engine.indexOf('function powerFactor('),engine.indexOf('function identityDamage('))+';return {powerFactor,guardFactor}')();
const {powerFactor,guardFactor}=powerAndGuard;
test('all 63 identities are defined and bounded',()=>{
 const keys=new Set(['ranged','melee','heavy','low','full','opening','counter','advantage','openingGuard','shield','rangedGuard','firstGuard','regen','drain']);
 for(const id of approved){const [name,key,value]=identity[id];assert.ok(name&&keys.has(key)&&value>0&&value<=.5);}
});
for(const id of approved)test('distinct moves and bounded passive '+id,()=>{
 const f=createFighter(id);assert.equal(new Set(f.attacks.map(a=>a[0])).size,4);
 for(const ctx of [{ranged:true,heavy:true,hp:.25,elapsed:1,counter:true,advantage:true,first:true},{ranged:false,heavy:false,hp:.9,elapsed:30,counter:false,advantage:false,first:false}]){
  const a=powerFactor(identity[id],ctx),b=guardFactor(identity[id],ctx);assert.ok(a>=1&&a<=1.5&&b>=.5&&b<=1);
 }
});
test('combo state resets on transitions',()=>assert.ok(engine.includes('function startSequence(kind,side=0){superIntent405=null;counterReady=0;combo=comboTimer=0;')));
