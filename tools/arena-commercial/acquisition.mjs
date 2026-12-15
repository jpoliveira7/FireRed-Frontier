// Commercial proposal builder: no delivery, tracking, live advertising or personal contacts.
export const PACKAGES=Object.freeze([
 Object.freeze({id:'trial',name:'Piloto',days:7,price:2500,placement:'Cartão estático de patrocinador',scope:'Uma campanha de teste'}),
 Object.freeze({id:'monthly',name:'Presença mensal',days:30,price:7500,placement:'Cartão estático de patrocinador',scope:'Uma campanha de 30 dias'}),
 Object.freeze({id:'season',name:'Presença trimestral',days:90,price:18000,placement:'Cartão estático de patrocinador',scope:'Uma campanha de 90 dias'})
]);
const clean=(v,n)=>{if(typeof v!=='string'||!v.trim()||v.trim().length>n||/[\x00-\x1f\x7f]/.test(v))throw Error('Texto inválido');return v.trim()};
const euro=n=>new Intl.NumberFormat('pt-PT',{style:'currency',currency:'EUR'}).format(n/100);
export function createProposal({company,packageId,price,days}={}){
 const name=clean(company,64),p=PACKAGES.find(x=>x.id===packageId);
 if(!p||!Number.isSafeInteger(price)||price<0||price>100000000||!Number.isSafeInteger(days)||days<1||days>365)throw Error('Condições inválidas');
 return {company:name,packageId:p.id,price,days,subject:'Proposta indicativa de patrocínio — '+name,body:[
 'Exmos. Senhores,','Estamos a avaliar uma futura colaboração comercial com '+name+' para um projeto de jogo digital.',
 'Formato: '+p.placement+' (sem anúncios durante o combate, sem rastreamento e sem recompensa por cliques).',
 'Duração proposta: '+days+' dias. Valor indicativo: '+euro(price)+' (tratamento fiscal a confirmar).',
 'Não garantimos impressões, cliques, vendas, alcance ou data de lançamento.',
 'Esta proposta é não vinculativa e está condicionada à obtenção dos direitos comerciais necessários, revisão de adequação do anunciante, validação técnica e acordo escrito. Não existe associação oficial a Pokémon ou aos seus titulares.',
 'Caso haja interesse, podemos discutir condições e disponibilidade antes de qualquer compromisso.'
 ].join('\n\n'),status:'draft',canActivate:false};
}
export function rankLead({category,fit=0,local=0,interest=0}={}){
 const allowed=['loja-tcg','acessorios','jogos','eventos','outro'];
 if(!allowed.includes(category)||![fit,local,interest].every(v=>Number.isSafeInteger(v)&&v>=0&&v<=5))throw Error('Avaliação inválida');
 return {score:fit*10+local*4+interest*6,reviewRequired:true};
}
export const CHECKLIST=Object.freeze(['Confirmar direitos comerciais e autorização de marcas','Confirmar identidade e adequação do anunciante ao público','Acordar valor, duração, conteúdos e condições de cancelamento','Validar destino HTTPS e ausência de rastreamento','Confirmar testes e aprovação antes da publicação']);
