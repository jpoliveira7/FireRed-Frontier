export const groups=[["home","Início","home",["home"]],["users","Jogadores","users",["users","analytics"]],["business","Negócio","money",["businessReport","finance","expenses","ads","drafts"]],["gameGroup","Jogo","game",["game","characters","summons","progression","economy"]],["more","Mais","more",["liveops","notifications","events","rewards","promos","remote","diagnostics","security"]]];
export const menus=[["home","Visão geral","home"],["users","Jogadores","users"],["analytics","Atividade e retenção","chart"],["businessReport","Rentabilidade","chart"],["finance","Financeiro","money"],["ads","Publicidade","ads"],["expenses","Despesas","wallet"],["drafts","Campanhas","calendar"],["economy","Economia","wallet"],["summons","Invocações","spark"],["game","Jogabilidade","game"],["characters","Personagens","users"],["progression","Progressão","chart"],["liveops","LiveOps","calendar"],["notifications","Notificações","clock"],["events","Eventos","calendar"],["rewards","Recompensas","wallet"],["promos","Promoções","spark"],["remote","Configuração","shield"],["diagnostics","Diagnóstico","health"],["security","Segurança","shield"]];
export const moduleFor=p=>({home:'home',users:'users',analytics:'game',finance:'finance',businessReport:'businessReport',expenses:'finance',ads:'commercial',drafts:'commercial',economy:'economy',game:'game',characters:'game',progression:'game',summons:'game',liveops:'liveops',notifications:'notifications',events:'liveops',rewards:'liveops',promos:'liveops',remote:'liveops',diagnostics:'diagnostics',security:'security'}[p]||'home');

export function normalizeSearch(s){return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase()}
export function findMenus(q){const words=normalizeSearch(q).split(/\s+/).filter(Boolean);return menus.filter(m=>{const group=groups.find(g=>g[3].includes(m[0]));const hay=normalizeSearch(m[1]+' '+(group?.[1]||''));return words.every(w=>hay.includes(w))})}
export function csvText(rows){
 if(!Array.isArray(rows)||!rows.length)return '';
 const columns=[...new Set(rows.flatMap(r=>Object.keys(r)))];
 const val=v=>{let s=v==null?'':typeof v==='object'?JSON.stringify(v):String(v);if(typeof v!=='number'&&/^[\s\u0000-\u001f]*[=+\-@]|^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 return '\ufeff'+columns.map(val).join(';')+'\r\n'+rows.map(r=>columns.map(k=>val(r[k])).join(';')).join('\r\n');
}
export function safeIsoDate(value){if(value==null||value==='')return null;const d=new Date(value);return Number.isFinite(d.getTime())?d.toISOString():null}
export function businessMetrics(data){
 const s=data?.sourceStatus||{},valid=v=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0;
 const known=(source,v)=>s[source]==='ok'&&valid(v)?v:null;
 const purchases=known('orders',data?.finance?.revenue),advertising=known('adReports',data?.adReports?.revenue_cents),expenses=known('business',data?.business?.expenseTotal);
 const purchasesLessExpenses=purchases!==null&&expenses!==null?purchases-expenses:null;
 const gross=purchases!==null&&advertising!==null&&Number.isSafeInteger(purchases+advertising)?purchases+advertising:null;
 const result=gross!==null&&expenses!==null?gross-expenses:null;
 return {purchases,advertising,expenses,purchasesLessExpenses,gross,result};
}
export function reportRows(page,data){
 if(!data)return null;
 if(page==='businessReport'){const m=businessMetrics(data);return Object.entries(m).map(([metric,amount_cents])=>({metric,amount_cents,currency:'EUR',period_days:data.days??null,start_utc:data.start??null,read_at:data.at??null,scope:'recorded_only_not_settlement'}));}
 if(['available','unavailable'].includes(data.nativeTelemetryState)){
  const n=data.nativeTelemetry;
  if(page==='summons')return n?.rarities??null;
  if(page==='progression')return n?.progression??null;
  if(page==='characters')return null;
 }
 const kind={notifications:'notification',events:'event',rewards:'reward',promos:'promo',remote:'config'}[page];
 if(page==='liveops'||kind)return data.liveops?.items?.filter(x=>!kind||x.kind===kind).map(({id,kind,title,starts_on,ends_on,state,revision,payload})=>({id,kind,title,starts_on,ends_on,state,revision,payload}));
 return ({home:data.cloud?.daily,users:data.cloud?.saveRows?.map(({uid,revision,updated})=>({cloud_id:uid,revision,updated_utc:safeIsoDate(updated)})),analytics:data.playerAnalytics?.daily,finance:data.finance?.rows,expenses:data.business?.expenses,drafts:data.business?.drafts,economy:data.economy?.resources,ads:data.adReports?.rows,security:data.securityAudit?.rows,game:data.cloud?.daily,characters:data.gameSummary?.collection==='enabled'?data.gameSummary.characters:null,progression:data.gameSummary?.collection==='enabled'?data.gameSummary.progression:null,summons:data.telemetry?.collection==='enabled'?data.telemetry.rarities:null,diagnostics:data.sourceStatus?Object.entries(data.sourceStatus).map(([source,status])=>({source,status})):null})[page]??null;
}
