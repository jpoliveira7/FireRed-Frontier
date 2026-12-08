const ArenaFoundation=(()=>{
'use strict';
const KEY='arena-legends-v1',BACKUP=KEY+'-backup',RECOVERY=KEY+'-recovery';
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const number=(v,f=0,max=Number.MAX_SAFE_INTEGER)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):f;
function normalize(raw,defaults,roster){
 const ids=new Set(roster.map(d=>d.id)),r=record(raw)?raw:{},out={...defaults,...r};
 for(const k of ['credits','wins','losses','tower','totalDamage','trainingCount','evolutionCount','captures'])out[k]=number(r[k],defaults[k]||0);
 out.owned=Array.isArray(r.owned)?[...new Set(r.owned.filter(id=>ids.has(id)))]:[...defaults.owned];
 if(!out.owned.length)out.owned=[...defaults.owned];
 out.shiny=Array.isArray(r.shiny)?[...new Set(r.shiny.filter(id=>out.owned.includes(id)))]:[];
 out.xp=Object.fromEntries(Object.entries(record(r.xp)?r.xp:{}).filter(([id])=>ids.has(Number(id))).map(([id,v])=>[id,number(v)]));
 out.condition=Object.fromEntries(Object.entries(record(r.condition)?r.condition:{}).filter(([id])=>ids.has(Number(id))).map(([id,v])=>[id,typeof v==='number'&&Number.isFinite(v)?Math.max(.15,Math.min(1,v)):1]));
 out.claimed=Object.fromEntries(Object.entries(record(r.claimed)?r.claimed:{}).filter(([k,v])=>v===true&&/^[a-z0-9_-]+$/i.test(k)&&k!=='__proto__'));
 out.routes=Object.fromEntries(Object.entries(record(r.routes)?r.routes:{}).filter(([k,v])=>v===true&&/^[0-8]$/.test(k)));
 out.league=number(r.league,0,6);out.badges=Array.isArray(r.badges)?[...new Set(r.badges.filter(x=>Number.isInteger(x)&&x>=0&&x<8))]:[1,2,3,6].slice(0,number(r.gym,0,4));out.gym=out.badges.length;
 out.legendCaught=out.owned.includes(150)||r.legendCaught===true;
 for(const k of ['sound','music'])out[k]=typeof r[k]==='boolean'?r[k]:defaults[k];
 for(const [k,allowed] of [['quality',['high','low']],['difficulty',['easy','normal','hard']],['aim',['assist','manual']]])out[k]=allowed.includes(r[k])?r[k]:defaults[k];
 out.schemaVersion=2;return out
}
function parse(text){if(text==null)return null;try{const v=JSON.parse(text);return record(v)&&Array.isArray(v.owned)&&record(v.xp)&&v.owned.some(Number.isInteger)?v:null}catch{return null}}
function store(getStorage,defaults,roster,notify=()=>{}){
 let previous=null,protectedRaw=null,blocked=false;
 function load(){let raw=null,backup=null;try{const st=getStorage();raw=st.getItem(KEY);backup=st.getItem(BACKUP)}catch{notify('Armazenamento indisponível. O progresso pode não ficar guardado.');blocked=true;return normalize({},defaults,roster)}
 const valid=parse(raw),old=parse(backup);if(valid){previous=raw;return normalize(valid,defaults,roster)}
 if(raw===null&&!old)return normalize({},defaults,roster);
 if(raw!==null){protectedRaw=raw;try{const st=getStorage(),prior=st.getItem(RECOVERY);if(prior===null)st.setItem(RECOVERY,raw);else if(prior!==raw){blocked=true;notify('Gravação danificada. A cópia anterior foi preservada; exporta os dados antes de continuar.')}}catch{blocked=true;notify('Não foi possível preservar a gravação danificada. Não será substituída.')}}
 if(old){previous=backup;notify('Gravação recuperada da cópia de segurança.');return normalize(old,defaults,roster)}
 let partial;try{partial=JSON.parse(raw||'{}')}catch{}
 notify('Gravação inválida. Foi preservada uma cópia dos dados originais. Verifica a coleção antes de continuar.');return normalize(partial,defaults,roster)}
 function persist(value){if(blocked){notify('Gravação protegida ou indisponível. Exporta o progresso antes de sair.');return false}try{const st=getStorage(),next=JSON.stringify(normalize(value,defaults,roster));if(previous&&previous!==next)st.setItem(BACKUP,previous);st.setItem(KEY,next);previous=next;return true}catch{notify('Não foi possível guardar o progresso. Não feches o jogo sem exportar uma cópia.');return false}}
 function exportData(value){return JSON.stringify({app:'pokemon-arena',format:1,save:normalize(value,defaults,roster),recovery:protectedRaw},null,2)}
 return {load,persist,exportData}
}
const groups={
 Planta:'Chicote de Vinha|Raio Solar|Folha Navalha|Pó do Sono|Bomba de Sementes|Planta Frenética|Absorção|Tempestade de Folhas|Lâmina de Folha|Mega Dreno',
 Fogo:'Brasa|Lança-chamas|Presa de Fogo|Fúria de Fogo|Explosão de Fogo',Dragão:'Garra do Dragão|Meteoro',
 Água:'Jato de Água|Aqua Cauda|Pulsação de Água|Hidro Bomba|Canhão de Água|Hidro Canhão|Bolhas',
 Inseto:'Fio de Seda|Picada',Voador:'Rajada|Ataque de Asa',Normal:'Ataque Rápido|Hiperpresa|Estrelas|Último Recurso',
 Elétrico:'Choque do Trovão|Trovão|Faísca|Descarga',Psíquico:'Confusão|Psíquico|Psicocorte|Psystrike',
 Lutador:'Golpe de Karaté|Golpe Sísmico|Soco Dinâmico|Combate Corpo a Corpo',
 Pedra:'Lançamento de Rocha|Deslizamento|Pedrada|Túmulo de Rocha|Investida de Rocha',
 Terra:'Terremoto|Tapa de Lama',Fantasma:'Espanto|Bola Sombra|Soco Sombrio|Maldição',Sombrio:'Pulso Sombrio',
 Veneno:'Lodo|Gás Venenoso|Bomba de Lodo|Névoa Tóxica',Gelo:'Raio de Gelo'
};
const moveTypes=Object.fromEntries(Object.entries(groups).flatMap(([type,names])=>names.split('|').map(name=>[name,type])));
const burn={'Brasa':2,'Lança-chamas':3,'Presa de Fogo':2,'Fúria de Fogo':3,'Explosão de Fogo':3},paralysis={'Choque do Trovão':.8,'Trovão':1.5,'Faísca':1,'Descarga':1.5},push={'Jato de Água':18,'Aqua Cauda':24,'Pulsação de Água':20,'Hidro Bomba':30,'Canhão de Água':24,'Hidro Canhão':32};
function move(d,row,i){if(!row)return null;const [name,kind,p,range,cost,cd,wind,explicitType]=row,type=explicitType||moveTypes[name];if(!type)throw Error('Tipo de ataque em falta: '+name);
 const effects={heal:kind==='drain'?.32:0,slow:kind==='control'?2:0,burn:burn[name]||0,paralyze:paralysis[name]||0,push:push[name]||0};
 const desc=[effects.heal?'Recupera vida':'',effects.slow?'Abranda':'',effects.burn?'Queimadura':'',effects.paralyze?'Paralisia':'',effects.push?'Repele':''].filter(Boolean).join(' · ')||({lunge:'Investida',area:'Área',beam:'Feixe',shot:'Projétil'}[kind]||'Alcance');
 return {name,kind,p,range,cost,cd,wind,type,desc,...effects,speed:kind==='beam'?530:kind==='lunge'?500:370,r:kind==='beam'?22:14,recovery:i===1?1.05:.68}
}
function validateRoster(roster,moves,colors){const ids=new Set(roster.map(d=>d.id));if(ids.size!==roster.length)throw Error('Pokémon duplicado');for(const d of roster){if(d.ev&&!ids.has(d.ev))throw Error('Evolução inválida: '+d.n);if(moves[d.id]?.length!==2)throw Error('São necessários dois especiais: '+d.n);for(let i=0;i<2;i++){const m=move(d,moves[d.id][i],i);if(!colors[m.type]||![m.p,m.range,m.cost,m.cd,m.wind].every(v=>Number.isFinite(v)&&v>0)||m.cost>100)throw Error('Ataque inválido: '+m.name)}}return roster.length*2}
return {normalize,store,move,validateRoster,parse,KEY,BACKUP,RECOVERY}
})();
