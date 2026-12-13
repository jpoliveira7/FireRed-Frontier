const ArenaAdventure=(()=>{
const sites=[
['a0','Monte Lua','r1',2,'cave','Fósseis desaparecidos','Fragmento de fóssil','Caixa de contrabando','Os recrutas guardam os fósseis roubados.',[[35,60,130,90],[315,60,130,90],[170,205,140,60]],[[100,180],[380,180]],[240,95]],
['a1','S.S. Anne','g2',4,'water','Convés de desafio','Bilhete de embarque','Diário do marinheiro','O marinheiro aguarda no convés superior.',[[30,65,125,85],[325,65,125,85],[30,245,125,65],[325,245,125,65]],[[100,200],[380,200]],[240,75]],
['a2','Torre Pokémon','r3',5,'cave','Ecos de Lavender','Oferenda antiga','Registo de aparições','Os guardiões da torre esperam-te.',[[45,70,105,90],[330,70,105,90],[175,230,130,55]],[[90,200],[390,200]],[240,90]],
['a3','Base da Team Rocket','g3',6,'city','Operação secreta','Cartão de acesso','Documentos Rocket','O oficial está na sala de comando.',[[25,65,140,85],[315,65,140,85],[25,255,140,65],[315,255,140,65]],[[100,185],[380,185]],[240,85]],
['a4','Zona Safari','g4',7,'forest','Reserva de Fuchsia','Placa da reserva','Relatório do guarda','O guarda quer testar a tua preparação.',[[30,55,110,85],[340,55,110,85],[180,200,120,55]],[[95,175],[385,175]],[240,85]],
['a5','Silph Co.','g5',8,'city','Laboratório ocupado','Credencial Silph','Terminal de segurança','A equipa de invasão ocupa o laboratório.',[[30,50,145,100],[305,50,145,100],[30,245,130,60],[320,245,130,60]],[[100,190],[380,190]],[240,80]],
['a6','Mansão Pokémon','g6',9,'lava','Segredo de Cinnabar','Diário de investigação','Amostra de laboratório','Os guardiões protegem a sala de arquivos.',[[35,70,130,85],[315,70,130,85],[170,235,140,45]],[[95,190],[385,190]],[240,90]],
['a7','Quartel de Viridian','g7',10,'city','Última operação Rocket','Mapa de operações','Comunicado de Giovanni','O comandante protege a última operação.',[[25,60,145,95],[310,60,145,95],[25,245,140,70],[315,245,140,70]],[[100,190],[380,190]],[240,80]]
].map(([id,name,parent,chapter,theme,subtitle,clue1,clue2,desc,blocks,clues,boss])=>({id,name,parent,chapter,theme,subtitle,clues:[clue1,clue2],desc,solids:blocks.map(([x,y,w,h])=>({x,y,w,h})),cluePoints:clues,boss,reward:50+chapter*10}));
const byId=id=>sites.find(x=>x.id===id),forChapter=i=>sites.find(x=>x.chapter===i);
function normalize(s){let p=s.adventure||{};s.adventure={visited:sites.filter(a=>Array.isArray(p.visited)&&p.visited.includes(a.id)).map(a=>a.id),clues:Object.fromEntries(sites.map(a=>[a.id,[...new Set((Array.isArray(p.clues?.[a.id])?p.clues[a.id]:[]).filter(i=>i===0||i===1))]])),supplies:sites.filter(a=>Array.isArray(p.supplies)&&p.supplies.includes(a.id)).map(a=>a.id)};return s.adventure}
function ready(id,s){let a=byId(id);return !!a&&(s.storyProgress?.chapter??0)>=a.chapter}
function visit(s,id){if(!ready(id,s))return false;let p=normalize(s);if(!p.visited.includes(id))p.visited.push(id);return true}
function clue(s,id,i){if(!ready(id,s)||![0,1].includes(i))return false;let p=normalize(s);if(!p.visited.includes(id)||p.clues[id].includes(i))return false;p.clues[id].push(i);return true}
function clueCount(s,id){return s.adventure?.clues?.[id]?.length||0}
function supply(s,id){if(!ready(id,s)||clueCount(s,id)!==2)return false;let p=normalize(s);if(p.supplies.includes(id))return false;p.supplies.push(id);s.credits+=byId(id).reward;s.balls=Math.min(999999999,(s.balls||0)+2);return true}
function canFight(s,id){let a=byId(id);return !!a&&s.storyProgress?.chapter===a.chapter&&s.storyProgress.seen.includes(a.chapter)&&!s.storyProgress.wins.includes(a.chapter)&&clueCount(s,id)===2}
function layout(id){let a=byId(id);if(!a)return null;return {special:id,theme:a.theme,route:false,solids:a.solids.map(b=>({...b})),grass:id==='a4'?[{x:32,y:245,w:110,h:80},{x:338,y:245,w:110,h:80}]:[],points:[...a.cluePoints.map(([x,y],i)=>({id:'clue'+i,x,y,label:a.clues[i]})),{id:'event',x:a.boss[0],y:a.boss[1],label:'Encontro da história'},{id:'supply',x:240,y:305,label:'Provisões'},{id:'exit0',x:240,y:393,label:'Regressar',target:a.parent},...(id==='a4'?[{id:'safari',x:390,y:330,label:'Encontro Safari'}]:[])]}}
return {sites,byId,forChapter,normalize,ready,visit,clue,clueCount,supply,canFight,layout}
})();
