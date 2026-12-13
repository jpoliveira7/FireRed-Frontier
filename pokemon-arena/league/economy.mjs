export const items=Object.freeze([
{id:'frame-silver',name:'Moldura Prata',kind:'frame',price:450,rank:0,color:'#aabfd5'},
{id:'frame-gold',name:'Moldura Ouro',kind:'frame',price:1200,rank:1000,color:'#e9be65'},
{id:'frame-diamond',name:'Moldura Diamante',kind:'frame',price:2500,rank:2000,color:'#6ce7f5'},
{id:'frame-master',name:'Moldura Mestre',kind:'frame',price:4500,rank:2500,color:'#bb91ff'},
{id:'frame-legend',name:'Moldura Lenda',kind:'frame',price:7500,rank:3000,color:'#ff8d8d'},
{id:'shiny-pikachu',name:'Pikachu cromático',kind:'avatar',pokemon:25,price:1500,rank:0},
{id:'shiny-charizard',name:'Charizard cromático',kind:'avatar',pokemon:6,price:3000,rank:1000},
{id:'shiny-lucario',name:'Lucario cromático',kind:'avatar',pokemon:448,price:4000,rank:1500},
{id:'shiny-mewtwo',name:'Mewtwo cromático',kind:'avatar',pokemon:150,price:6500,rank:2500},
{id:'season-gold',name:'Insígnia Campeão Ouro',kind:'frame',price:null,color:'#f9dc88'},
{id:'season-diamond',name:'Insígnia Campeão Diamante',kind:'frame',price:null,color:'#8ff6ff'},
{id:'season-legend',name:'Insígnia Lenda da Temporada',kind:'frame',price:null,color:'#ffb2e8'}
].map(Object.freeze));
export const byId=id=>typeof id==='string'?items.find(x=>x.id===id):undefined;
export function seasonalExtras(tier){const i=['Bronze','Prata','Ouro','Platina','Diamante','Mestre','Lenda'].indexOf(tier);return {tickets:i>=6?3:i>=4?2:i>=2?1:0,item:i>=6?'season-legend':i>=4?'season-diamond':i>=2?'season-gold':null}}
export const milestoneTickets=wins=>({25:1,50:2,100:3}[wins]||0);
