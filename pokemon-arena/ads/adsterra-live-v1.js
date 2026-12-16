(()=>{'use strict';
const frame=document.getElementById('game');if(!frame)return;let detach=()=>{};
function attach(){detach();let d;try{d=frame.contentDocument}catch{return}const menu=d?.querySelector('#menu'),dock=menu?.querySelector('.arena259Scroll');if(!dock)return;
const w=d.defaultView;if(!w||d.getElementById('arenaAdsterraEntry'))return;
let disposed=false;
const el=(tag,txt)=>{const a=d.createElement(tag);if(txt)a.textContent=txt;return a};
const active=()=>!disposed&&menu.classList.contains('on')&&!frame.inert&&!d.querySelector('#app')?.inert&&!document.hidden&&!d.hidden&&!d.querySelector('#arenaModes240:not([hidden]),#overlay.on,#overlay.show');
const btn=el('button','Beta pública · Privacidade e feedback');btn.type='button';btn.id='arenaAdsterraEntry';btn.style.cssText='display:block;min-height:44px;width:100%;margin:8px 0';dock.append(btn);
btn.addEventListener('click',()=>{if(!active())return;window.open(new URL('./beta.html',location.href).href,'_blank','noopener,noreferrer')});
 // Actual first-party promotion, not a third-party impression. No network or tracking.
 const house=el('section');house.id='arenaHousePromotion';house.setAttribute('aria-label','Publicidade própria');house.style.cssText='box-sizing:border-box;display:grid;gap:4px;max-width:100%;margin:8px 0;padding:10px 12px;border:1px solid #5b88aa;border-radius:12px;background:linear-gradient(115deg,#112c46,#1d4152);color:#eaf6ff';
 const houseLabel=el('small','BETA PÚBLICA · SEM PUBLICIDADE EXTERNA');houseLabel.style.cssText='font-size:10px;letter-spacing:.08em;color:#bed3e5';
 const houseTitle=el('strong','BATTLE LEAGUE · PvP Online (Beta)');houseTitle.style.cssText='font-size:14px';
 const houseCopy=el('small','Desafia outros jogadores em batalhas online.');houseCopy.style.cssText='font-size:12px;color:#d0dfef';
 const houseCTA=el('button','Descobrir Battle League');houseCTA.type='button';houseCTA.style.cssText='min-height:44px;width:100%;margin-top:4px';
 houseCTA.addEventListener('click',()=>{if(!active())return;const target=d.getElementById('arenaPvpOnline');if(target&&!target.disabled){target.click()}else{const alternative=d.getElementById('arenaPlay240');if(alternative&&!alternative.disabled)alternative.click()}});
 house.append(houseLabel,houseTitle,houseCopy,houseCTA);dock.append(house);
 function syncHouse(){house.hidden=!active();house.style.display=house.hidden?'none':'grid';}
 syncHouse();
 function syncEntry(){btn.hidden=!active();btn.style.display=btn.hidden?'none':'block';}syncEntry();

const sync=()=>{syncHouse();syncEntry()};
const obs=new w.MutationObserver(sync);for(const n of [menu,d.querySelector('#app'),d.querySelector('#overlay'),d.querySelector('#arenaModes240')].filter(Boolean))obs.observe(n,{attributes:true,attributeFilter:['class','inert','hidden','style']});
const fo=new MutationObserver(sync);fo.observe(frame,{attributes:true,attributeFilter:['inert','style']});document.addEventListener('visibilitychange',sync);d.addEventListener('visibilitychange',sync);
detach=()=>{disposed=true;obs.disconnect();fo.disconnect();document.removeEventListener('visibilitychange',sync);d.removeEventListener('visibilitychange',sync);btn.remove();house.remove()};sync();
}
frame.addEventListener('load',attach);if(frame.contentDocument?.readyState==='complete')attach();
})();
