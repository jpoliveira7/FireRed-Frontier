/* V31.6: one authoritative whitelist. Archive catalog and save records are not deleted. */
(function(g){
 'use strict';
 const models=Object.freeze([
Object.freeze({"id":669,"shiny":true,"kind":"flabebe-local","rank":"R"}),
Object.freeze({"id":185,"shiny":false,"kind":"sudowoodo-local","rank":"SR"}),
Object.freeze({"id":334,"shiny":true,"kind":"altaria-local","rank":"SR"}),
Object.freeze({"id":172,"shiny":false,"kind":"pichu-local","rank":"R"}),
Object.freeze({"id":704,"shiny":false,"kind":"goomy-local","rank":"R"}),
Object.freeze({"id":453,"shiny":false,"kind":"croagunk-local","rank":"R"}),
Object.freeze({"id":192,"shiny":true,"kind":"sunflora-local","rank":"SR"}),
Object.freeze({"id":331,"shiny":true,"kind":"cacnea-local","rank":"R"}),
Object.freeze({"id":296,"shiny":false,"kind":"makuhita-local","rank":"R"}),
Object.freeze({"id":194,"shiny":false,"kind":"wooper-local","rank":"R"}),
Object.freeze({"id":335,"shiny":false,"kind":"zangoose-local","rank":"SR"}),
Object.freeze({"id":447,"shiny":true,"kind":"riolu-local","rank":"SR"}),
Object.freeze({"id":637,"shiny":false,"kind":"volcarona-local","rank":"SSR"}),
Object.freeze({"id":242,"shiny":false,"kind":"blissey-local","rank":"SSR"}),
Object.freeze({"id":156,"shiny":false,"kind":"quilava-local","rank":"SR"}),
Object.freeze({"id":333,"shiny":false,"kind":"swablu-local","rank":"R"}),

Object.freeze({"id":215,"shiny":false,"kind":"sneasel-local","rank":"SR"}),
Object.freeze({"id":214,"shiny":false,"kind":"heracross-local","rank":"SSR"}),
Object.freeze({"id":149,"shiny":true,"kind":"dragonite-local","rank":"SSR"}),
Object.freeze({"id":200,"shiny":false,"kind":"misdreavus-local","rank":"SR"}),
Object.freeze({"id":88,"shiny":false,"kind":"grimer-local","rank":"R"}),
Object.freeze({"id":203,"shiny":false,"kind":"girafarig-local","rank":"SR"}),
Object.freeze({"id":128,"shiny":false,"kind":"tauros-local","rank":"SR"}),
Object.freeze({"id":59,"shiny":false,"kind":"arcanine-local","rank":"SSR"}),
Object.freeze({"id":196,"shiny":true,"kind":"espeon-local","rank":"SSR"}),
Object.freeze({"id":999,"shiny":true,"kind":"gimmighoul-roaming-local","rank":"R"}),
Object.freeze({"id":1006,"shiny":true,"kind":"iron-valiant-local","rank":"SSR"}),
Object.freeze({"id":57,"shiny":false,"kind":"primeape-local","rank":"SR"}),
Object.freeze({"id":80,"shiny":false,"kind":"slowbro-local","rank":"SR"}),
Object.freeze({"id":959,"shiny":false,"kind":"tinkaton-local","rank":"SSR"}),
Object.freeze({"id":157,"shiny":false,"kind":"typhlosion-local","rank":"SSR"}),
Object.freeze({"id":197,"shiny":true,"kind":"umbreon-local","rank":"SSR"}),

Object.freeze({"id":744,"shiny":false,"kind":"rockruff-local","rank":"R"}),
Object.freeze({"id":706,"shiny":true,"kind":"goodra-local","rank":"SSR"}),
Object.freeze({"id":701,"shiny":false,"kind":"hawlucha-local","rank":"SR"}),
Object.freeze({"id":658,"shiny":false,"kind":"greninja-local","rank":"SSR"}),
Object.freeze({"id":745,"shiny":false,"kind":"lycanroc-midday-local","rank":"SR"}),
Object.freeze({"id":10152,"shiny":false,"kind":"lycanroc-dusk-local","rank":"SR"}),
Object.freeze({"id":418,"shiny":false,"kind":"buizel-local","rank":"R"}),
Object.freeze({"id":454,"shiny":false,"kind":"toxicroak-local","rank":"SR"}),
Object.freeze({"id":479,"shiny":false,"kind":"rotom-local","rank":"SR"}),
  Object.freeze({"id":195,"shiny":false,"kind":"quagsire-local","rank":"SR"}),
  Object.freeze({"id":151,"shiny":true,"kind":"mew-local","rank":"LEGEND"}),
  Object.freeze({"id":123,"shiny":false,"kind":"scyther-local","rank":"SSR"}),
  Object.freeze({"id":100,"shiny":false,"kind":"voltorb-local","rank":"R"}),
  Object.freeze({id:94,shiny:true,kind:'gengar-local',rank:'SSR'}),
  Object.freeze({id:93,shiny:true,kind:'haunter-local',rank:'SR'}),
  Object.freeze({id:82,shiny:true,kind:'magneton-local',rank:'SR'}),
  Object.freeze({id:58,shiny:false,kind:'growlithe-local',rank:'R'}),
  Object.freeze({id:52,shiny:false,kind:'meowth-local',rank:'R'}),
  Object.freeze({id:478,shiny:false,kind:'froslass-local',rank:'SR'}),
  Object.freeze({id:382,shiny:false,kind:'kyogre-local',rank:'LEGEND'}),
  Object.freeze({id:383,shiny:false,kind:'groudon-local',rank:'LEGEND'}),
  Object.freeze({id:384,shiny:false,kind:'rayquaza-local',rank:'LEGEND'}),
  Object.freeze({id:1000,shiny:false,kind:'gholdengo-local',rank:'SSR'}),
  Object.freeze({id:887,shiny:false,kind:'dragapult-local',rank:'SSR'}),
  Object.freeze({id:937,shiny:true,kind:'ceruledge-local',rank:'SSR'}),
  Object.freeze({id:936,shiny:false,kind:'armarouge-local',rank:'SSR'}),
  Object.freeze({id:778,shiny:false,kind:'mimikyu-local',rank:'SR'}),
  Object.freeze({id:448,shiny:true,kind:'lucario-local',rank:'SSR'}),
  Object.freeze({id:417,shiny:false,kind:'pachirisu-local',rank:'R'}),
  Object.freeze({id:248,shiny:false,kind:'tyranitar-local',rank:'SSR'}),
  Object.freeze({id:246,shiny:false,kind:'larvitar-local',rank:'R'}),
  Object.freeze({id:132,shiny:false,kind:'ditto-local',rank:'R'}),
  Object.freeze({id:147,shiny:false,kind:'dratini-local',rank:'R'}),
  Object.freeze({id:133,shiny:false,kind:'eevee-local',rank:'R'}),
  Object.freeze({id:183,shiny:false,kind:'marill-local',rank:'R'}),
  Object.freeze({id:4,shiny:true,kind:'charmander-local',rank:'R'}),
  Object.freeze({id:25,shiny:false,kind:'stadium-local',rank:'R'}),
  Object.freeze({id:6,shiny:false,kind:'charizard-local',rank:'SSR'}),
  Object.freeze({id:68,shiny:false,kind:'machamp-developed',rank:'SSR'}),
  Object.freeze({id:150,shiny:false,kind:'mewtwo-local',rank:'LEGEND'})
 ]);
 const ids=Object.freeze(models.map(m=>m.id)),byId=id=>models.find(m=>m.id===Number(id)),has=id=>!!byId(id),variant=id=>!!byId(id)?.shiny;
 const modes=Object.freeze(['ranked339','training','survival']);
 const ranks=['R','SR','SSR','LEGEND'],base={R:60,SR:30,SSR:9,LEGEND:1};
 const activeRanks=()=>ranks.filter(r=>models.some(m=>m.rank===r));
 function rankFor(request,guaranteed=false){const available=activeRanks(),i=ranks.indexOf(request);if(available.includes(request))return request;return guaranteed?(available.find(r=>ranks.indexOf(r)>=i)||available.at(-1)):(available.filter(r=>ranks.indexOf(r)<=i).at(-1)||available[0]);}
 function odds(){const o={R:0,SR:0,SSR:0,LEGEND:0};for(const r of ranks)o[rankFor(r)]+=base[r];return o;}
 function draw({count,pity=0,random=Math.random}){if(![1,10].includes(count))throw Error('Quantidade inválida');let streak=Math.max(0,Math.min(99,Math.floor(pity)||0)),result=[];for(let i=0;i<count;i++){const p=random();let r=streak>=99?rankFor('LEGEND',true):rankFor(p<.01?'LEGEND':p<.1?'SSR':p<.4?'SR':'R');if(count===10&&i===9&&result.every(v=>v.rank==='R')&&r==='R')r=rankFor('SR',true);const pool=models.filter(m=>m.rank===r),m=pool[Math.min(pool.length-1,Math.max(0,Math.floor(random()*pool.length)))];result.push({id:m.id,rank:r,shiny:m.shiny});streak=r==='LEGEND'?0:Math.min(99,streak+1);}return {result,pity:streak};}
 const permits=(id,shiny)=>has(id)&&variant(id)===!!shiny;
 g.ArenaRoster316=Object.freeze({models,ids,byId,has,variant,modes,ranks:Object.freeze(ranks),rankFor,odds,draw,permits});
})(globalThis);
