const ArenaWorld=(()=>{
const W=480,H=440,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const cities=['Pewter','Cerúleo','Vermilion','Celadon','Fuchsia','Saffron','Cinnabar','Viridian'];
const themes=['forest','forest','cave','water','forest','water','city','lava','cave'];
const story=['A primeira viagem começa em Pallet. Explora a Rota 1 e prepara a equipa para Brock.','A Insígnia Rocha abre caminho para Cerúleo.','Misty foi vencida. Segue para Vermilion.','A próxima paragem é Celadon, cidade das plantas.','A jornada continua em Fuchsia.','Saffron guarda um desafio psíquico.','Viaja até Cinnabar e enfrenta Blaine.','Regressa a Viridian para o desafio final.','Oito insígnias! A Liga espera no Planalto Indigo.'];
function valid(z){return /^(start|league|legend|g[0-7]|r[0-8])$/.test(z)}
function ready(z,save,legend){if(!valid(z))return false;if(z==='start')return true;if(z==='league')return save.gym===8;if(z==='legend')return legend;if(z[0]==='r')return +z.slice(1)<=save.gym;let i=+z.slice(1),next=Array.from({length:8},(_,j)=>j).find(j=>!save.badges.includes(j));return save.badges.includes(i)||i===next}
function links(z){if(z==='start')return ['r0'];if(z==='league')return ['r8','legend'];if(z==='legend')return ['league'];let n=+z.slice(1);return z[0]==='r'?[n===0?'start':'g'+(n-1),n===8?'league':'g'+n]:['r'+n,'r'+(n+1)]}
function layout(z){let route=z[0]==='r',i=route?+z.slice(1):z[0]==='g'?+z.slice(1):0,theme=route?themes[i]:z==='legend'?'cave':z==='league'?'city':z==='start'?'forest':['cave','water','city','forest','forest','city','lava','forest'][i];let solids=[],points=[],grass=[];
if(route){solids=[{x:22,y:94,w:92,h:66},{x:366,y:210,w:90,h:70}];grass=[{x:32,y:190,w:112,h:110},{x:340,y:75,w:110,h:104}];points=[{id:'trainer',x:310,y:190,label:'Treinador'},{id:'guide',x:170,y:324,label:'Guia'}]}
else{solids=[{x:38,y:56,w:132,h:100},{x:310,y:56,w:132,h:100},{x:38,y:232,w:108,h:75},{x:334,y:232,w:108,h:75}];points=[{id:'heal',x:104,y:180,label:'Centro Pokémon'},{id:'guide',x:388,y:180,label:'Habitante'},{id:'challenge',x:240,y:100,label:z==='start'?'Professor':z==='league'?'Liga':z==='legend'?'Mewtwo':'Ginásio'}]}
let adjacent=links(z);points.push({id:'exit0',x:240,y:393,label:'Saída',target:adjacent[0]});if(adjacent[1])points.push({id:'exit1',x:240,y:36,label:'Avançar',target:adjacent[1]});return {theme,route,solids,points,grass}}
function blocked(x,y,solids){return x<15||x>W-15||y<18||y>H-18||solids.some(b=>x>b.x-10&&x<b.x+b.w+10&&y>b.y-9&&y<b.y+b.h+9)}
function step(p,dx,dy,dt,solids){let length=Math.hypot(dx,dy);if(length>1){dx/=length;dy/=length}let x=p.x+dx*132*clamp(dt,0,.1),y=p.y+dy*132*clamp(dt,0,.1);if(blocked(x,p.y,solids))x=p.x;if(blocked(x,y,solids))y=p.y;return {x,y,distance:Math.hypot(x-p.x,y-p.y)}}
function nearest(p,points){return points.map(n=>({...n,d:Math.hypot(p.x-n.x,p.y-n.y)})).filter(n=>n.d<45).sort((a,b)=>a.d-b.d)[0]||null}
function inGrass(p,grass){return grass.some(g=>p.x>g.x&&p.x<g.x+g.w&&p.y>g.y&&p.y<g.y+g.h)}
return {W,H,cities,story,valid,ready,links,layout,blocked,step,nearest,inGrass}
})();
