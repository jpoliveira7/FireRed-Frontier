function installLobby54(){
 const host=document.createElement('arena-lobby');
 $('menu').append(host);
 const shadow=host.attachShadow({mode:'open'});
 const item=(target,label,symbol,sub='')=>`<button data-go="${target}" aria-label="${label}">${icon(symbol)}<span>${label}${sub?'<small>'+sub+'</small>':''}</span></button>`;
 shadow.innerHTML=`<style>/* LOBBY54 */</style>
 <header>${item('profile','Perfil','gym')}<b id="money"></b>${item('account','Conta','system')}${item('settingsBtn','Definições','gear')}${item('arenaZipUpdate','Atualizar','arrow')}</header>
 <main><div class="scene"><small>KANTO &nbsp; / &nbsp; 01</small><strong>Arena Legends</strong><i></i>
 <img alt=""><button data-go="arenaLead240"><span id="lead"></span></button>
 ${item('rewardEntry28','Prémios','liga')}</div>
 <section>
 <div class="primary">${item('arenaPlay240','Batalhar','combat','Escolher modo')}${item('summonEntry22','Invocar','gym','Portal')}</div>
 <div class="modes">${item('arenaPvpOnline','Online','liga','Battle League · Beta')}${item('arenaQuickRank451','Classificação','gym','Contra IA')}${item('arenaQuickTrain259','Treino','training','Técnicas')}${item('arenaQuickSurvival451','Sobrevivência','survival','Cinco vagas')}</div>
 <button data-go="continueJourney">${icon('dex')}<span>Pokédex <small id="count"></small></span><progress></progress></button>
 <button data-go="featuredMission">${icon('mission')}<span id="goal"></span>${icon('arrow')}</button>
 </section></main>
 <nav>${item('story54','História','map')}${item('partyBtn','Equipa','controls')}${item('dexBtn','Pokédex','dex')}${item('missionsBtn','Missões','mission')}${item('shop54','Loja','system')}</nav>`;
 const q=s=>shadow.querySelector(s),art=q('img');
 window.addEventListener('cloud54',e=>{q('[data-go=account] span').textContent=e.detail});
 art.onerror=()=>{art.hidden=true};art.onload=()=>{art.hidden=false};
 shadow.addEventListener('click',e=>{
  const id=e.target.closest('button')?.dataset.go;if(!id)return;
  if(id==='story54')return openStory460();if(id==='shop54')return showBag();
  if(id==='account')return window.Arena54.open();
  const btn=$(id);
  if(!btn&&id==='arenaPvpOnline'){e.target.closest('button').querySelector('small').textContent='Abre o jogo no site';return}
  if(!btn&&id==='featuredMission')return $('missionsBtn').click();
  btn?.click();
 });
 function draw(){
  const id=activeParty316()[0]||activeOwned316()[0];
  const src=id?hdArtURL(id,activeShiny316(id)):'';
  if(src&&art.getAttribute('src')!==src){art.hidden=true;art.src=src}
  host.toggleAttribute('eco',save.quality!=='high');
  q('header span').textContent=(save.trainerProfile?.name||'Treinador').slice(0,10)+' · '+teXP(save).lv;
  q('#money').textContent=save.credits.toLocaleString('pt-PT')+' ¥';
  q('#lead').textContent=[$('arenaLeadName240')?.textContent,$('arenaLeadMeta240')?.textContent].filter(Boolean).join('   /   ');
  q('#count').textContent=$('journeyStatus').textContent;
  q('progress').max=activeRoster316().length;q('progress').value=activeOwned316().length;
  q('#goal').textContent=$('featuredMission')?.querySelector('b')?.textContent||'Ver missões';
  q('.primary button:last-child small').textContent=$('arenaBallCount240').textContent;
  q('[data-go="arenaZipUpdate"]').hidden=!$('arenaZipUpdate');
 }
 new MutationObserver(draw).observe($('menu'),{childList:true,subtree:true,characterData:true});
 draw();
}
