// Direct sponsorship preview. No cookies, trackers, ad SDK, rewards or impression billing.
const text=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max&&!/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/u.test(v);
export function selectSponsor(config,now=Date.now()){
 if(config?.enabled!==true||config?.rightsApproved!==true||config?.contractApproved!==true||!Array.isArray(config.campaigns)||!Number.isFinite(now)||config.campaigns.length>500||!Array.isArray(config.allowedHosts)||config.allowedHosts.length>100)return null;
 for(const c of config.campaigns){
  if(!c||!text(c.name,64)||!text(c.title,100)||!text(c.description,180)||!text(c.destination,300)||!Number.isSafeInteger(c.start)||!Number.isSafeInteger(c.end)||c.end<=c.start||now<c.start||now>=c.end)continue;
  if(!/^https:\/\//.test(c.destination)||/[\\\s?#]/u.test(c.destination))continue;
  let u;try{u=new URL(c.destination)}catch{continue}
  if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||!Array.isArray(config.allowedHosts)||!config.allowedHosts.includes(u.hostname))continue;
  if(u.port||!text(c.id,64)||u.hostname==='localhost'||u.hostname.endsWith('.localhost')||u.hostname.endsWith('.local')||!/^([a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$/i.test(u.hostname))continue;
  return Object.freeze({id:c.id,name:c.name,title:c.title,description:c.description,destination:u.href});
 }
 return null;
}
export const DISABLED_CONFIG=Object.freeze({enabled:false,rightsApproved:false,contractApproved:false,allowedHosts:Object.freeze([]),campaigns:Object.freeze([])});
export function mountSponsor(container,{config=DISABLED_CONFIG,preview=false,now=Date.now()}={}){
 const doc=container.ownerDocument;
 container.replaceChildren();container.hidden=true;
 const sponsor=preview?{name:'Exemplo fictício',title:'Espaço para patrocinador',description:'Demonstração de um cartão publicitário. Não existe anunciante associado.'}:selectSponsor(config,now);
 if(!sponsor)return false;
 const el=(tag,cls,value)=>{const n=doc.createElement(tag);n.className=cls;n.textContent=value;return n};
 container.append(el('small','sponsor-label',preview?'DEMONSTRAÇÃO · SEM RECEITA':'PUBLICIDADE · PATROCÍNIO'),el('h2','sponsor-title',sponsor.title),el('p','sponsor-name',sponsor.name),el('p','sponsor-description',sponsor.description));
 if(!preview){const link=el('a','sponsor-link','Conhecer patrocinador');link.href=sponsor.destination;link.target='_blank';link.rel='sponsored noopener noreferrer';link.referrerPolicy='no-referrer';container.append(link)}
 container.append(el('small','sponsor-note','Visita opcional. Sem recompensas por cliques.'));
 container.hidden=false;return true;
}
