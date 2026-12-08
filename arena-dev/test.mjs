import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('./src/foundation.js',import.meta.url),'utf8'),html=readFileSync(new URL('../pokemon-arena/game.html',import.meta.url),'utf8');
const F=new Function(source+';return ArenaFoundation')();
const extract=(a,b,n)=>new Function(html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)))+';return '+n)();
const data=extract('const data=','const byId','data'),moves=extract('const tacticalMoves=','function namesFor','tacticalMoves'),colors=extract('const colors=','const data=','colors'),base=extract('const baseSave=','/* FOUNDATION MODULE START */','baseSave');
let checks=0;const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(JSON.stringify({actual:a,expected:b}));checks++};
eq(data.length,39);eq(F.validateRoster(data,moves,colors),78);eq(F.move(data.find(d=>d.id===6),moves[6][0],0).burn,0);eq(F.move(data.find(d=>d.id===94),moves[94][1],1).type,'Sombrio');eq(F.move(data.find(d=>d.id===131),moves[131][0],0).push,0);eq(F.move(data.find(d=>d.id===4),moves[4][1],1).burn,3);eq(F.move(data.find(d=>d.id===25),moves[25][1],1).paralyze,1.5);
let mem=new Map(),warnings=[],st={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};let original={...base,credits:560,wins:4,xp:{25:140},gym:1,claimed:{first:true}};mem.set(F.KEY,JSON.stringify(original));let store=F.store(()=>st,base,data,m=>warnings.push(m)),save=store.load();eq([save.credits,save.wins,save.xp[25],save.badges,save.claimed.first],[560,4,140,[1],true]);save.credits+=100;eq(store.persist(save),true);eq(JSON.parse(mem.get(F.BACKUP)).credits,560);mem.set(F.KEY,'broken JSON');eq(F.store(()=>st,base,data,m=>warnings.push(m)).load().credits,560);eq(mem.get(F.RECOVERY),'broken JSON');let quota=F.store(()=>({getItem:()=>null,setItem:()=>{throw Error('quota')}}),base,data,m=>warnings.push(m));quota.load();eq(quota.persist(save),false);eq(F.normalize({owned:null,xp:[],credits:-3},base,data).owned,base.owned);eq(F.normalize({owned:[25,25,999],xp:{25:140}},base,data).owned,[25]);eq(warnings.length>0,true);new Function(html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>')));eq(html.includes('/* FOUNDATION MODULE START */\n'+source.trim()+'\n/* FOUNDATION MODULE END */'),true);


const combatSource=readFileSync(new URL('./src/combat.js',import.meta.url),'utf8');
const C=new Function(combatSource+';return ArenaCombat')();
eq(html.includes('/* COMBAT MODULE START */\n'+combatSource.trim()+'\n/* COMBAT MODULE END */'),true);
eq(C.sweep(0,0,100,0,50,5,6),true);
eq(C.sweep(0,0,100,0,50,10,6),false);
eq(C.forward({x:0,y:0},{x:-10,y:0,d:{hp:100}},{x:1,y:0},150,25),false);
eq(C.forward({x:0,y:0},{x:100,y:0,d:{hp:100}},{x:1,y:0},150,25),true);
eq(C.damageValue({atk:20},{def:1},2,0,10,10),0);
eq(C.damageValue({atk:40},{def:1},2.4,1,40,1)>C.damageValue({atk:18},{def:2},2.4,1,1,40)*40,true);
eq(C.state({hp:10,channel:{}},{countdown:0}),'channel');
eq(C.state({hp:0},{countdown:0}),'ko');
eq(C.score({p:2,cost:30,range:100},80,0,100,false),-Infinity);
eq(C.profiles.hard.reaction<C.profiles.easy.reaction,true);

const animSource=readFileSync(new URL('./src/animation.js',import.meta.url),'utf8');
const A=new Function(animSource+';return ArenaAnimation')();
eq(html.includes('/* ANIMATION MODULE START */\n'+animSource.trim()+'\n/* ANIMATION MODULE END */'),true);
eq(Object.keys(A.rigs).length,39);
eq(data.every(d=>!!A.rigs[d.id]),true);
eq(A.affine([0,0],[1,0],[0,1],[2,3],[4,3],[2,5]),[2,0,0,2,2,3]);
eq(A.affine([0,0],[0,0],[0,1],[0,0],[1,0],[0,1]),null);
for(const d of data){const e=A.envelope({d,hp:100,vx:90,vy:0,action:{max:1},wind:.5},.4,0,false);eq(A.vertex(d.id,'biped',.25,.8,e).every(Number.isFinite),true)}

const worldSource=readFileSync(new URL('./src/world.js',import.meta.url),'utf8');
const W=new Function(worldSource+';return ArenaWorld')();
eq(html.includes('/* WORLD MODULE START */\n'+worldSource.trim()+'\n/* WORLD MODULE END */'),true);
const fresh={gym:0,badges:[]};
eq(W.ready('r0',fresh,false),true);eq(W.ready('g0',fresh,false),true);eq(W.ready('r1',fresh,false),false);eq(W.ready('league',fresh,false),false);eq(W.ready('legend',fresh,false),false);
const zones=['start','league','legend',...Array.from({length:8},(_,i)=>'g'+i),...Array.from({length:9},(_,i)=>'r'+i)];
for(const z of zones){const l=W.layout(z);eq(W.blocked(240,340,l.solids),false);eq(l.points.every(p=>!W.blocked(p.x,p.y,l.solids)),true);eq(W.links(z).every(W.valid),true);eq(W.step({x:240,y:340},0,-1,.1,l.solids).y<340,true)}
eq(W.step({x:180,y:100},-1,0,.1,W.layout('start').solids).x,180);
eq(W.inGrass({x:80,y:220},W.layout('r0').grass),true);

const journeySource=readFileSync(new URL('./src/journey.js',import.meta.url),'utf8');
const J=new Function(journeySource+';return ArenaJourney')();
eq(html.includes('/* JOURNEY MODULE START */\n'+journeySource.trim()+'\n/* JOURNEY MODULE END */'),true);
const trainer=J.normalize({owned:[1,4,7,25,133],credits:100});
eq(trainer.balls,10);eq(trainer.party.length,5);
eq(J.buy(trainer,5),true);eq(trainer.balls,15);eq(trainer.credits,0);eq(J.buy(trainer,1),false);
eq(J.removeParty(trainer,1),true);eq(J.addParty(trainer,1),true);
eq(J.capture(trainer,16,.7,false,0,0),'unavailable');
eq(J.capture(trainer,16,.25,false,0,.99),'escaped');eq(trainer.balls,14);
eq(J.capture(trainer,16,.25,true,0,0),'caught');eq(trainer.balls,13);eq(trainer.owned.includes(16),true);eq(trainer.party.includes(16),true);
eq(J.capture(trainer,16,.25,true,0,0),'unavailable');
eq(J.chance(.1,true,0)>J.chance(.35,false,0),true);
eq(J.reward('gym',true,true).credits>J.reward('gym',false,true).credits,true);
J.daily(trainer).wins=4;eq(J.daily(trainer,'2000-01-01').wins,4);eq(J.daily(trainer,'2099-01-01').wins,0);

const ultimateSource=readFileSync(new URL('./src/ultimate.js',import.meta.url),'utf8');
const U=new Function(ultimateSource+';return ArenaUltimate')();
eq(html.includes('/* ULTIMATE MODULE START */\n'+ultimateSource.trim()+'\n/* ULTIMATE MODULE END */'),true);
eq(U.volume(-5),0);eq(U.volume(150),100);eq(U.volume(NaN),70);eq(U.volume(undefined,55),55);eq(U.sound('Fogo')[2],'sawtooth');eq(U.sound('unknown'),U.sound('Normal'));
eq(U.normalize({}).fxVolume,75);eq(U.normalize({}).musicVolume,55);
eq(U.assetList([{id:1,mega:2},{id:2}],id=>String(id)),['1','2']);
eq(U.imageOK({ok:true,headers:{get:()=> 'image/png'}}),true);eq(U.imageOK({ok:true,headers:{get:()=> 'text/html'}}),false);eq(U.imageOK(null),false);

const storySource=readFileSync(new URL('./src/story.js',import.meta.url),'utf8');
const S=new Function(storySource+';return ArenaStory')();
eq(html.includes('/* STORY MODULE START */\n'+storySource.trim()+'\n/* STORY MODULE END */'),true);
eq(S.chapters.length,14);
eq(S.chapters.every(c=>c.team.every(([id,lv])=>data.some(d=>d.id===id)&&lv>0)),true);
const campaign={owned:[25],credits:0,badges:[],routes:{},league:0,legendCaught:false};
S.normalize(campaign);eq(S.complete(campaign,0),false);
let storyReward=0;
for(let i=0;i<14;i++){eq(campaign.storyProgress.chapter,i);eq(S.win(campaign,i),false);campaign.storyProgress.seen.push(i);const c=S.chapters[i];if(c.team.length)eq(S.win(campaign,i),true);if(c.route!==null)campaign.routes[c.route]=true;if(c.badge!==null)campaign.badges.push(c.badge);if(c.final===6)campaign.league=6;if(c.final===7)campaign.legendCaught=true;eq(S.tasks(campaign,i).every(x=>x.done),true);eq(S.complete(campaign,i),true);storyReward+=c.reward;eq(S.complete(campaign,i),false)}
eq(campaign.storyProgress.chapter,14);eq(campaign.credits,storyReward);campaign.captures=3;eq(S.claimSide(campaign,'rescue'),true);eq(S.claimSide(campaign,'rescue'),false);

const adventureSource=readFileSync(new URL('./src/adventure.js',import.meta.url),'utf8');
const D=new Function(adventureSource+';return ArenaAdventure')();
eq(html.includes('/* ADVENTURE MODULE START */\n'+adventureSource.trim()+'\n/* ADVENTURE MODULE END */'),true);
eq(D.sites.length,8);
for(const a of D.sites){let st={storyProgress:{chapter:a.chapter-1,seen:[],wins:[]},credits:0,balls:10};D.normalize(st);eq(D.ready(a.id,st),false);st.storyProgress.chapter++;st.storyProgress.seen.push(a.chapter);eq(D.visit(st,a.id),true);eq(D.canFight(st,a.id),false);eq(D.clue(st,a.id,0)&&!D.clue(st,a.id,0),true);eq(D.clue(st,a.id,1)&&D.canFight(st,a.id),true);eq(D.supply(st,a.id)&&!D.supply(st,a.id)&&st.balls===12,true);let l=D.layout(a.id);eq(W.blocked(240,340,l.solids),false);for(let p of l.points)eq(W.blocked(p.x,p.y,l.solids),false);let reached=new Set(),queue=[[240,340]];while(queue.length){let [x,y]=queue.pop(),k=x+','+y;if(reached.has(k)||W.blocked(x,y,l.solids))continue;reached.add(k);for(let [dx,dy] of [[10,0],[-10,0],[0,10],[0,-10]])queue.push([x+dx,y+dy])}for(let p of l.points)eq([...reached].some(k=>{let [x,y]=k.split(',').map(Number);return Math.hypot(x-p.x,y-p.y)<35}),true)}

const universeSource=readFileSync(new URL('./src/universe.js',import.meta.url),'utf8');
{
const V=new Function(universeSource+';return ArenaUniverse')();
eq(html.includes('/* UNIVERSE MODULE START */\n'+universeSource.trim()+'\n/* UNIVERSE MODULE END */'),true);
eq(Object.keys(V.modes).length,7);
const comp={gym:0,league:0};
eq(V.ready(comp,'tournament'),true);eq(V.ready(comp,'bossrush'),false);eq(V.ready(comp,'elite'),false);
comp.gym=8;eq(V.ready(comp,'elite'),false);comp.league=6;eq(V.ready(comp,'elite'),true);
const bracket=V.run('tournament',10,[1,4,7,25],123);
eq(bracket.bracket.map(x=>x.length),[8,4,2,1]);eq(bracket.team.length,4);eq(bracket.bracket.every(x=>x.some(m=>m.a.id==='you')),true);
eq(V.run('bossrush',10,[1,4],42).team.map(x=>x.lv),[11,12,13,14,15]);
eq(V.run('expedition',10,[1,4],42).team.length,5);
eq(V.run('weekly',10,[1,4],42),V.run('weekly',10,[1,4],42));
eq(V.record(comp,'weekly',3,true,0,20).credits>V.record(comp,'weekly',3,true,0,20).credits,true);
eq(V.record(comp,'weekly',3,true,0,21).credits>V.record(comp,'weekly',3,true,0,21).credits,true);
eq(V.bossFloor(10),true);eq(V.bossFloor(11),false);eq(V.medal(44),3);eq(V.medal(90),2);eq(V.medal(91),1);
V.record(comp,'elite',3,true,2);V.record(comp,'elite',3,true,2);eq(comp.universe.elite,[2]);
eq(V.run('elite',35,[1,4],42,[{id:74,lv:3},{id:95,lv:8}]).team.length,2);
}
console.log(checks+' regression checks passed');
