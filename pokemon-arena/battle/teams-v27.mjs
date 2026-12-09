const D=(id,name,types,base,iv,passive,attacks)=>({id,name,types,base,iv,passive,attacks});
export const roster=[
D(25,'Pikachu',['electric'],[35,55,40,90],[23,28,21,30],'Estática',[['Choque do Trovão','electric'],['Electrobola','electric'],['Proteção','normal'],['Trovão Supremo','electric']]),
D(4,'Charmander',['fire'],[39,52,43,65],[25,26,22,25],'Chama',[['Brasa','fire'],['Lança-Chamas','fire'],['Proteção','normal'],['Explosão de Chamas','fire']]),
D(1,'Bulbasaur',['grass','poison'],[45,49,49,45],[28,22,28,20],'Crescimento',[['Chicote de Vinha','grass'],['Folha Navalha','grass'],['Proteção','normal'],['Raio Solar','grass']]),
D(16,'Pidgey',['normal','flying'],[40,45,40,56],[24,24,24,26],'Olhar atento',[['Rajada','flying'],['Lâmina de Ar','flying'],['Proteção','normal'],['Vendaval','flying']]),
D(7,'Squirtle',['water'],[44,48,65,43],[25,23,30,21],'Torrente',[['Jato de Água','water'],['Pistola de Água','water'],['Proteção','normal'],['Hidro Bomba','water']]),
D(19,'Rattata',['normal'],[30,56,35,72],[21,29,20,28],'Fuga',[['Ataque Rápido','normal'],['Pulso Sombrio','dark'],['Proteção','normal'],['Super Presa','normal']])];
const strong={electric:['water','flying'],fire:['grass'],grass:['water'],water:['fire'],flying:['grass'],poison:['grass'],normal:[],dark:[]},weak={electric:['electric','grass'],fire:['fire','water'],grass:['fire','grass','poison','flying'],water:['water','grass'],flying:['electric'],poison:['poison'],normal:[],dark:[]};
export const typeFactor=(type,def)=>def.reduce((n,t)=>n*(strong[type]?.includes(t)?1.5:weak[type]?.includes(t)? .7:1),1);
export function createTeams(){return [roster.slice(0,3),roster.slice(3)].map(team=>team.map(r=>{const level=5,max=100+Math.round(r.base[0]*.9+r.iv[0]*.5+level);return {...r,level,max,hp:max,atk:r.base[1]+r.iv[1]*.5,def:r.base[2]+r.iv[2]*.5,speed:r.base[3]+r.iv[3]*.5,condition:'',conditionTime:0};}));}
export const nextAlive=(team,index)=>team.findIndex((p,i)=>i!==index&&p.hp>0);
export const teamFraction=team=>team.reduce((n,p)=>n+p.hp/p.max,0);
export function attackDamage(n,from,to,type){const boost=from.hp/from.max<.34&&['fire','grass','water'].includes(type)&&from.types.includes(type)?1.18:1;return Math.max(1,Math.round(n*Math.max(.78,Math.min(1.25,from.atk/to.def))*typeFactor(type,to.types)*boost));}
export function moveCards(p){const data=[[12,21,1.45,'bolt'],[9,15,1.15,'shot'],[8,0,1.05,'guard'],[30,45,2.65,'super']];return data.map(([cost,dmg,dur,kind],i)=>({cost,dmg,dur,kind,name:p.attacks[i][0],type:p.attacks[i][1]}));}
export function applyCondition(p,type,roll){if(p.condition||roll>.25||p.types.includes(type))return '';if(type==='electric')p.condition='PARALISIA';else if(type==='fire')p.condition='QUEIMADURA';else if(type==='poison')p.condition='VENENO';else return '';p.conditionTime=4;return p.condition;}
export function stepCondition(p,dt){if(!p.condition)return 0;const old=p.conditionTime;p.conditionTime=Math.max(0,old-dt);const dmg=p.condition!=='PARALISIA'&&Math.ceil(old)>Math.ceil(p.conditionTime)?2:0;if(p.conditionTime<=0)p.condition='';return dmg;}
