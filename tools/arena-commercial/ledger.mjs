// Offline commercial planning only. Never exports runtime advertising configuration.
const stages=['lead','proposal','contract','completed','cancelled'];
const str=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n&&!/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/u.test(v);
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const money=v=>Number.isSafeInteger(v)&&v>=0&&v<=100000000;
export function validateCampaign(c){
 if(!c||!str(c.id,64)||!(/^[a-zA-Z0-9_-]+$/).test(c.id)||!str(c.sponsor,64)||!str(c.title,100)||!stages.includes(c.stage)||!date(c.start)||!date(c.end)||c.end<c.start||!money(c.quoted)||!money(c.received)||c.received>c.quoted)throw new Error('Campanha inválida');
 if(c.received!==0&&!['contract','completed'].includes(c.stage))throw new Error('Recebimento exige contrato registado');
 return {id:c.id,sponsor:c.sponsor.trim(),title:c.title.trim(),stage:c.stage,start:c.start,end:c.end,quoted:c.quoted,received:c.received};
}
export function normalizeLedger(data){
 if(!data||data.schema!==1||!Array.isArray(data.campaigns)||data.campaigns.length>500)throw new Error('Ficheiro inválido');
 const campaigns=Array.from(data.campaigns,validateCampaign);
 if(new Set(campaigns.map(c=>c.id)).size!==campaigns.length)throw new Error('IDs duplicados');
 return {schema:1,campaigns};
}
export function summarize(data,today=new Date().toISOString().slice(0,10)){
 const {campaigns}=normalizeLedger(data);
 const sum=(rows,key)=>rows.reduce((n,c)=>n+c[key],0);
 const pipeline=campaigns.filter(c=>['lead','proposal'].includes(c.stage));
 const booked=campaigns.filter(c=>['contract','completed'].includes(c.stage));
 return {campaigns:campaigns.length,prospects:new Set(pipeline.map(c=>c.sponsor.toLowerCase())).size,pipeline:sum(pipeline,'quoted'),contracted:sum(booked,'quoted'),received:sum(booked,'received'),outstanding:sum(booked,'quoted')-sum(booked,'received'),scheduled:booked.filter(c=>c.stage==='contract'&&c.end>=today).length,activeInGame:false};
}
export function upsert(data,c){const d=normalizeLedger(data), row=validateCampaign(c);return normalizeLedger({schema:1,campaigns:[...d.campaigns.filter(x=>x.id!==row.id),row]});}
export function remove(data,id){return normalizeLedger({schema:1,campaigns:normalizeLedger(data).campaigns.filter(c=>c.id!==id)});}
export const emptyLedger=()=>({schema:1,campaigns:[]});
