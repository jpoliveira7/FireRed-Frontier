const D=(id,name,types,base,iv,passive,attacks)=>({id,name,types,base,iv,passive,attacks});
export const roster=[
D(25,'Pikachu',['electric'],[35,55,40,90],[23,28,21,30],'Estática',[['Choque do Trovão','electric'],['Electrobola','electric'],['Proteção','normal'],['Trovão Supremo','electric']]),
D(4,'Charmander',['fire'],[39,52,43,65],[25,26,22,25],'Chama',[['Brasa','fire'],['Lança-Chamas','fire'],['Proteção','normal'],['Explosão de Chamas','fire']]),
D(1,'Bulbasaur',['grass','poison'],[45,49,49,45],[28,22,28,20],'Crescimento',[['Chicote de Vinha','grass'],['Folha Navalha','grass'],['Proteção','normal'],['Raio Solar','grass']]),
D(16,'Pidgey',['normal','flying'],[40,45,40,56],[24,24,24,26],'Olhar atento',[['Rajada','flying'],['Lâmina de Ar','flying'],['Proteção','normal'],['Vendaval','flying']]),
D(7,'Squirtle',['water'],[44,48,65,43],[25,23,30,21],'Torrente',[['Jato de Água','water'],['Pistola de Água','water'],['Proteção','normal'],['Hidro Bomba','water']]),
D(19,'Rattata',['normal'],[30,56,35,72],[21,29,20,28],'Fuga',[['Ataque Rápido','normal'],['Pulso Sombrio','dark'],['Proteção','normal'],['Super Presa','normal']]),
D(6,"Charizard",["fire","flying"],[78,84,78,100],[16,16,16,16],"Chama",[["Lança-Chamas","fire"],["Corte Aéreo","flying"],["Proteção","normal"],["Explosão de Fogo","fire"]]),
D(12,"Butterfree",["bug","flying"],[60,45,50,70],[16,16,16,16],"Olhos compostos",[["Rajada","flying"],["Zumbido","bug"],["Proteção","normal"],["Vendaval","flying"]]),
D(15,"Beedrill",["bug","poison"],[65,90,40,75],[16,16,16,16],"Enxame",[["Picada Venenosa","poison"],["Ataque Duplo","bug"],["Proteção","normal"],["Enxame Supremo","bug"]]),
D(17,"Pidgeotto",["normal","flying"],[63,60,55,71],[16,16,16,16],"Olhar atento",[["Rajada","flying"],["Lâmina de Ar","flying"],["Proteção","normal"],["Vendaval","flying"]]),
D(18,"Pidgeot",["normal","flying"],[83,80,75,101],[16,16,16,16],"Olhar atento",[["Corte Aéreo","flying"],["Ataque Rápido","normal"],["Proteção","normal"],["Furacão","flying"]]),
D(21,"Spearow",["normal","flying"],[40,60,30,70],[16,16,16,16],"Olhar atento",[["Rajada","flying"],["Ataque Aéreo","flying"],["Proteção","normal"],["Ataque Veloz","flying"]]),
D(22,"Fearow",["normal","flying"],[65,90,65,100],[16,16,16,16],"Olhar atento",[["Ataque Aéreo","flying"],["Rajada","flying"],["Proteção","normal"],["Furacão","flying"]]),
D(54,"Psyduck",["water"],[50,52,48,55],[16,16,16,16],"Humidade",[["Pistola de Água","water"],["Confusão","psychic"],["Proteção","normal"],["Hidro Bomba","water"]]),
D(94,"Gengar",["ghost","poison"],[60,65,60,110],[16,16,16,16],"Corpo amaldiçoado",[["Bola Sombria","ghost"],["Bomba de Lodo","poison"],["Proteção","normal"],["Pulso Sombrio","dark"]]),
D(130,"Gyarados",["water","flying"],[95,125,79,81],[16,16,16,16],"Intimidação",[["Hidro Bomba","water"],["Pulso do Dragão","dragon"],["Proteção","normal"],["Hidro Canhão","water"]]),
D(133,"Eevee",["normal"],[55,55,50,55],[16,16,16,16],"Adaptabilidade",[["Ataque Rápido","normal"],["Estrelas Cadentes","normal"],["Proteção","normal"],["Último Recurso","normal"]]),
D(2,"Ivysaur",["grass","poison"],[60,62,63,60],[16,16,16,16],"Crescimento",[["Chicote de Vinha","grass"],["Folha Navalha","grass"],["Proteção","normal"],["Raio Solar","grass"]]),
D(3,"Venusaur",["grass","poison"],[80,82,83,80],[16,16,16,16],"Crescimento",[["Bomba de Lodo","poison"],["Folha Navalha","grass"],["Proteção","normal"],["Raio Solar","grass"]]),
D(5,"Charmeleon",["fire"],[58,64,58,80],[16,16,16,16],"Chama",[["Brasa","fire"],["Lança-Chamas","fire"],["Proteção","normal"],["Explosão de Chamas","fire"]]),
D(8,"Wartortle",["water"],[59,63,80,58],[16,16,16,16],"Torrente",[["Jato de Água","water"],["Pulso de Água","water"],["Proteção","normal"],["Hidro Bomba","water"]]),
D(9,"Blastoise",["water"],[79,83,100,78],[16,16,16,16],"Torrente",[["Pulso de Água","water"],["Jato de Água","water"],["Proteção","normal"],["Hidro Canhão","water"]]),
D(20,"Raticate",["normal"],[55,81,60,97],[16,16,16,16],"Fuga",[["Ataque Rápido","normal"],["Mordida","dark"],["Proteção","normal"],["Super Presa","normal"]]),
D(26,"Raichu",["electric"],[60,90,55,110],[16,16,16,16],"Estática",[["Choque do Trovão","electric"],["Electrobola","electric"],["Proteção","normal"],["Trovão","electric"]])];
const strong={electric:['water','flying'],fire:['grass'],grass:['water'],water:['fire'],flying:['grass'],poison:['grass'],normal:[],dark:['psychic','ghost'],bug:['grass','psychic','dark'],ghost:['ghost','psychic'],psychic:['poison'],dragon:['dragon']},weak={electric:['electric','grass'],fire:['fire','water'],grass:['fire','grass','poison','flying'],water:['water','grass'],flying:['electric'],poison:['poison'],normal:[],dark:['dark'],bug:['fire','flying','poison','ghost'],ghost:['dark'],psychic:['psychic'],dragon:[]};
export const typeFactor=(type,def)=>def.reduce((n,t)=>n*(strong[type]?.includes(t)?1.5:weak[type]?.includes(t)? .7:1),1);
export function createFighter(id){const r=roster.find(p=>p.id===id);if(!r)return null;const level=5,max=100+Math.round(r.base[0]*.9+r.iv[0]*.5+level);return {...r,level,max,hp:max,atk:r.base[1]+r.iv[1]*.5,def:r.base[2]+r.iv[2]*.5,speed:r.base[3]+r.iv[3]*.5,condition:'',conditionTime:0};}
export function createTeams(){return [roster.slice(0,3),roster.slice(3,6)].map(t=>t.map(r=>createFighter(r.id)));}
export const nextAlive=(team,index)=>team.findIndex((p,i)=>i!==index&&p.hp>0);
export const teamFraction=team=>team.reduce((n,p)=>n+p.hp/p.max,0);
export function attackDamage(n,from,to,type){const boost=from.hp/from.max<.34&&['fire','grass','water'].includes(type)&&from.types.includes(type)?1.18:1;return Math.max(1,Math.round(n*Math.max(.78,Math.min(1.25,from.atk/to.def))*typeFactor(type,to.types)*boost));}
export function moveCards(p){const data=[[12,21,1.45,'bolt'],[9,15,1.15,'shot'],[8,0,1.05,'guard'],[30,45,2.65,'super']];return data.map(([cost,dmg,dur,kind],i)=>({cost,dmg,dur,kind,name:p.attacks[i][0],type:p.attacks[i][1]}));}
export function applyCondition(p,type,roll){if(p.condition||roll>.25||p.types.includes(type))return '';if(type==='electric')p.condition='PARALISIA';else if(type==='fire')p.condition='QUEIMADURA';else if(type==='poison')p.condition='VENENO';else return '';p.conditionTime=4;return p.condition;}
export function stepCondition(p,dt){if(!p.condition)return 0;const old=p.conditionTime;p.conditionTime=Math.max(0,old-dt);const dmg=p.condition!=='PARALISIA'&&Math.ceil(old)>Math.ceil(p.conditionTime)?2:0;if(p.conditionTime<=0)p.condition='';return dmg;}
