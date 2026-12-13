
let rewardTab281='daily',rewardPassPage386=0,bonus541=false;
function showRewards28(message=''){
 if(firstSummonRequired53())return showFirstSummon53();
 if(save.summoning22.pending.length)return showSummonReveal22();
 if(typeof message!=='string')message='';
 const {p,day,weekly,levels}=Rewards28.available(save),today=ArenaJourney.daily(save);
 const dailyDate=Rewards28.date(Date.parse(today.date+'T00:00:00Z')),can=p.last<day,cycle=p.login%7,claimed=!can&&p.login&&cycle===0?7:cycle;
 const tabs=[['daily','Diárias'],['missions','Desafios'],['pass','Passe'],['extra','Conquistas']];
 const tab=rewardTab281,bonus=tab==='daily'&&bonus541,count=activeOwned316().length;
 const medal=`<svg class="rMedal" aria-hidden="true" viewBox="0 0 180 148"><defs>
 <linearGradient id="rgold" x2=".3" y2="1"><stop stop-color="#fffad2"/><stop offset=".46" stop-color="#ffd55c"/><stop offset="1" stop-color="#de6721"/></linearGradient>
 <linearGradient id="rice" x2=".1" y2="1"><stop stop-color="white"/><stop offset="1" stop-color="#7edfed"/></linearGradient>
 <path id="rwing" d="M66 51 3 35Q9 57 45 63L13 58Q19 76 48 78L27 76Q34 92 65 93Z"/></defs>
 <g fill="url(#rice)" stroke="#fff" stroke-width="1.5"><use href="#rwing"/><use href="#rwing" transform="translate(180 0) scale(-1 1)"/></g>
 <path fill="#f36442" stroke="#ffd889" stroke-width="2" d="m66 81-18 59 20-10 10 13 13-49 14 49 9-14 19 10-19-60Z"/>
 <circle cx="90" cy="65" r="48" stroke="#9e501d" stroke-width="6" fill="url(#rgold)"/><circle cx="90" cy="62" r="48" stroke="#fff5ce" stroke-width="2" fill="url(#rgold)"/>
 <circle cx="90" cy="62" r="37" fill="#192953" stroke="#aa6718" stroke-width="3"/><circle cx="90" cy="62" r="32" fill="#22569a" stroke="#82d8fa" stroke-dasharray="2 4"/>
 <path fill="url(#rgold)" stroke="#fff6c1" stroke-width="2" d="M90 33 98 51 118 54 103 68 107 88 90 78 73 88 77 68 62 54 82 51Z"/>
 <path fill="#fff5bd" d="M90 35V63L64 54 82 52ZM90 63 105 85 90 77Z"/>
 <path class="spark" fill="white" d="M126 4q2 18 18 19-16 2-18 18-2-16-18-18 16-1 18-19M46 69q2 13 12 14-10 1-12 13-1-12-12-13 11-2 12-14"/></svg>`;
 const hero=(tag,title,caption,progress)=>`<div class="rHero"><div><small>${tag}</small><strong>${title}</strong><span>${caption}</span><meter min="0" max="100" value="${progress}"></meter></div>${medal}</div>`;
 const orb=rank=>`<i class="rOrb ${rank||'R'}" aria-hidden="true"></i>`;
 const row=(id,label,desc,ready,done=false,rank='R')=>`<div class="rTask ${done?'obtained':ready?'available':''}">${orb(rank)}<div><b>${label}</b><span>${desc}</span></div><button data-r28="${id}" ${ready?'':'disabled'}>${done?'Recebido':ready?'Receber':'Em curso'}</button></div>`;
 const action=(id,label,enabled=true)=>`<button class="rAction" id="${id}" ${enabled?'':'disabled'}>${label}</button>`;
 let top,body,foot;
 const bonusCount=Number(!p.welcome)+Number(p.login>=(p.monthly+1)*30)+Number(p.free>0);
 if(tab==='daily'&&!bonus){
  top=hero('REGISTO DE ENTRADA',p.login+(p.login===1?' dia':' dias'),can?'Tens um prémio à espera.':'Volta amanhã para o próximo.',claimed/7*100);
  body=`<div class="rWeek">${Rewards28.daily.map((v,i)=>`<div class="rDay ${i<claimed?'obtained':can&&i===cycle?'available':''}"><small>DIA ${i+1}</small>${orb(typeof v==='number'?'R':v)}<b>${typeof v==='number'?v+' PB':v}</b><span>${i<claimed?'Recebido':can&&i===cycle?'Hoje':i===6?'Garantido':'Por abrir'}</span></div>`).join('')}</div>
  <button class="rAction" data-r28="login" ${can?'':'disabled'}>${can?'Recolher prémio':'Prémio de hoje recebido'}</button>`;
  foot=`<button id="rBonus">${icon('liga')} Bónus de treinador <b>${bonusCount===1?'1 disponível':bonusCount?bonusCount+' disponíveis':'Ver todos'} ›</b></button>`;
 }else if(bonus){
  top=hero('BÓNUS DE TREINADOR','Invocações','Uma grátis a cada 8 horas',p.free/3*100);
  body=row('welcome','Boas-vindas','200 PB · 10 invocações',!p.welcome,p.welcome,'SSR')+row('month','30 entradas',p.login+' / '+((p.monthly+1)*30)+' · LEGEND',p.login>=(p.monthly+1)*30,false,'LEGEND')+`<div class="rTask available">${orb('SR')}<div><b>Invocação grátis</b><span id="freeClock28"></span></div><button id="freeSummon28">Invocar</button></div>`;
  foot='<button id="rBonus">‹ Calendário diário</button>';
 }else if(tab==='missions'){
  top=hero('VITÓRIAS DA SEMANA',weekly+' / 10','Completa o desafio semanal.',Math.min(weekly*10,100));
  body=row('first','Primeira vitória',Math.min(1,today.wins)+'/1 · 20 PB',today.wins>=1&&p.first<dailyDate,p.first>=dailyDate)+row('daily','Desafio diário',Math.min(today.wins,3)+'/3 · 20 PB + 100 XP',today.wins>=3&&p.daily<dailyDate,p.daily>=dailyDate)+row('week','Desafio semanal',Math.min(weekly,10)+'/10 · SSR',weekly>=10&&!p.weekClaim,p.weekClaim,'SSR')+row('event','Evento de '+['fogo','água','planta','eletricidade','psíquico','tipo normal'][p.week%6],Math.min(weekly,5)+'/5 · SR temático',weekly>=5&&!p.eventClaim,p.eventClaim,'SR');
  foot=action('rewardMissions28','Todas as missões ›');
 }else if(tab==='pass'){
  top=hero('PASSE GRATUITO','Nível '+levels,'2 vitórias por nível · 30 dias',levels*2);
  body=`<div class="rRoad">${Array.from({length:5},(_,i)=>{
   const n=5*rewardPassPage386+i+1,rank=n===50?'LEGEND':n%10===0?'SSR':'R',got=n<=p.seasonClaim,ready=n<=levels;
   return `<div class="rTask ${got?'obtained':ready?'available':''}">${orb(rank)}<b>Nv. ${n}</b><b>${rank==='R'?'20 PB + 50 XP':rank}</b><span>${got?'Recebido':ready?'Disponível':'Bloqueado'}</span></div>`;
  }).join('')}</div><div class="rPager"><button id="passPrev386" aria-label="Anterior" ${rewardPassPage386===0?'disabled':''}>‹</button><b>Etapa ${rewardPassPage386+1} / 10</b><button id="passNext386" aria-label="Seguinte" ${rewardPassPage386===9?'disabled':''}>›</button></div>`;
  foot=`<button data-r28="season" class="rAction" ${levels>p.seasonClaim?'':'disabled'}>${levels>p.seasonClaim?'Receber nível '+(p.seasonClaim+1):'Recebidos · '+p.seasonClaim+' / 50'}</button>`;
 }else{
  top=hero('COLEÇÃO',count+' / '+activeRoster316().length,'Pokémon registados',count/activeRoster316().length*100);
  const date=new Date(p.clock),done=p.birthdayYear>=date.getUTCFullYear();
  body=[10,50,100].filter(n=>n<=activeRoster316().length).map(n=>row('achievement:'+n,'Colecionador '+n,count+'/'+n+' · '+n*2+' PB',count>=n&&!p.achievements.includes(n),p.achievements.includes(n))).join('')+row('birthday','Aniversário','200 PB · anual',!!p.birthday&&date.toISOString().slice(5,10)===p.birthday&&!done,done,'SSR');
  foot=`<div class="rDate"><label for="birthday28">Aniversário <span>Mês-dia · opcional</span></label><input id="birthday28" type="text" maxlength="5" placeholder="12-31" value="${p.birthday||''}" ${p.birthday?'readonly':''}><button id="birthdaySave28" ${p.birthday?'disabled':''}>${p.birthday?'Guardado':'Guardar'}</button></div>`;
 }
 showModal(`<div class="club541 ${tab} ${save.quality!=='high'?'eco':''}">
 <header><div><small>CLUBE DO TREINADOR</small><strong>Recompensas</strong></div><button id="rewardClose28" aria-label="Fechar">×</button></header>
 <nav>${tabs.map(([id,n])=>`<button data-rewardtab281="${id}" aria-pressed="${tab===id}">${n}</button>`).join('')}</nav>
 ${top}<div class="rBody">${body}</div><footer>${foot}</footer>
 <div class="rBottom"><button id="rewardExit28">‹ Voltar</button><span role="status" class="${message?'rNotice':''}">${message?profileEscape386(message):'Se faltar um modelo, recebes a próxima raridade disponível.'}</span></div></div>`,'prizes541');
 $('rewardClose28').onclick=$('rewardExit28').onclick=()=>{bonus541=false;closeModal()};
 $('modal').querySelectorAll('[data-rewardtab281]').forEach(b=>b.onclick=()=>{bonus541=false;rewardTab281=b.dataset.rewardtab281;if(rewardTab281==='pass')rewardPassPage386=Math.min(9,Math.floor(p.seasonClaim/5));showRewards28()});
 $('modal').querySelectorAll('[data-r28]').forEach(b=>b.onclick=()=>claimReward28(b.dataset.r28));
 if($('rBonus'))$('rBonus').onclick=()=>{bonus541=!bonus541;showRewards28()};
 if($('freeSummon28')){$('freeSummon28').onclick=()=>{summonPane281='main';showSummons()};rewardStatus28()}
 if($('rewardMissions28'))$('rewardMissions28').onclick=showMissions;
 if($('passPrev386'))$('passPrev386').onclick=()=>{rewardPassPage386=Math.max(0,rewardPassPage386-1);showRewards28()};
 if($('passNext386'))$('passNext386').onclick=()=>{rewardPassPage386=Math.min(9,rewardPassPage386+1);showRewards28()};
 if($('birthdaySave28'))$('birthdaySave28').onclick=()=>{const v=$('birthday28').value.trim(),d=new Date('2000-'+v+'T00:00:00Z');if(!/^\d{2}-\d{2}$/.test(v)||!Number.isFinite(+d)||d.toISOString().slice(5,10)!==v){showRewards28('Data inválida. Usa MM-DD.');return}const prior=JSON.stringify(save);const q=Rewards28.normalize(save);if(q.birthday)return;q.birthday=v;if(!persist()){save=JSON.parse(prior);showRewards28('Não foi possível guardar.');return}showRewards28('Aniversário guardado.')};
}
