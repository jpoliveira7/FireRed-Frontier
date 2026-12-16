(()=>{'use strict';
const endpoint='https://arena-commercial-preview.onrender.com/api/adsterra',slots={"320x50":{"key":"dc623ad6623dedda7db5d1a7fa93d3c4","width":320,"height":50},"300x250":{"key":"2363e054fb37956ff371dcd9a1396120","width":300,"height":250}};
function validResponse(raw,now=Date.now()){
 if(!raw||raw.enabled!==true||!Number.isSafeInteger(raw.expiresAt)||raw.expiresAt<=now||raw.expiresAt>now+65000||!Array.isArray(raw.banners)||raw.banners.length!==2)return false;
 return Object.entries(slots).every(([name,s])=>raw.banners.some(b=>b&&b.provider==='Adsterra'&&b.placement===name&&b.width===s.width&&b.height===s.height&&b.scriptUrl==='https://bauval.org/22/'+s.key&&b.options?.key===s.key&&b.options?.format==='iframe'&&b.options?.width===s.width&&b.options?.height===s.height));
}
const frame=document.getElementById('game');if(!frame)return;let detach=()=>{};
async function status(){try{const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),5000);try{const r=await fetch(endpoint,{mode:'cors',credentials:'omit',cache:'no-store',signal:ac.signal});if(!r.ok)return null;const p=await r.json();return validResponse(p)?p:null}finally{clearTimeout(timer)}}catch{return null}}
function attach(){
 detach();let d;try{d=frame.contentDocument}catch{return}const menu=d?.querySelector('#menu'),dock=menu?.querySelector('.arena259Scroll');if(!dock)return;
 const w=d.defaultView;if(!w||d.getElementById('arenaAdsterraEntry'))return;
 let disposed=false,dialog=null,timer=null,leaseTimer=null,loading=false,mounted=false,consent=false,opening=0;
 const el=(tag,txt)=>{const a=d.createElement(tag);if(txt)a.textContent=txt;return a};
 const active=()=>!disposed&&menu.classList.contains('on')&&!frame.inert&&!d.querySelector('#app')?.inert&&!document.hidden&&!d.hidden&&!d.querySelector('#arenaModes240:not([hidden]),#overlay.on,#overlay.show');
 const btn=el('button','Patrocinadores');btn.type='button';btn.id='arenaAdsterraEntry';btn.hidden=true;btn.style.cssText='display:none;min-height:44px;width:100%;margin:8px 0';dock.append(btn);
 const showButton=on=>{btn.hidden=!on;btn.style.display=on?'block':'none'};
 // Actual first-party promotion, not a third-party impression. No network or tracking.
 const house=el('section');house.id='arenaHousePromotion';house.setAttribute('aria-label','Publicidade própria');house.style.cssText='box-sizing:border-box;display:grid;gap:4px;max-width:100%;margin:8px 0;padding:10px 12px;border:1px solid #5b88aa;border-radius:12px;background:linear-gradient(115deg,#112c46,#1d4152);color:#eaf6ff';
 const houseLabel=el('small','PUBLICIDADE PRÓPRIA · POKÉMON ARENA');houseLabel.style.cssText='font-size:10px;letter-spacing:.08em;color:#bed3e5';
 const houseTitle=el('strong','BATTLE LEAGUE · PvP Online');houseTitle.style.cssText='font-size:14px';
 const houseCopy=el('small','Desafia outros jogadores em batalhas online.');houseCopy.style.cssText='font-size:12px;color:#d0dfef';
 const houseCTA=el('button','Descobrir Battle League');houseCTA.type='button';houseCTA.style.cssText='min-height:44px;width:100%;margin-top:4px';
 houseCTA.addEventListener('click',()=>{if(!active())return;const target=d.getElementById('arenaPvpOnline');if(target&&!target.disabled){target.click()}else{const alternative=d.getElementById('arenaPlay240');if(alternative&&!alternative.disabled)alternative.click()}});
 house.append(houseLabel,houseTitle,houseCopy,houseCTA);dock.append(house);
 function syncHouse(){house.hidden=!active();house.style.display=house.hidden?'none':'grid';}
 syncHouse();
 function close(){opening++;clearTimeout(leaseTimer);clearInterval(timer);timer=leaseTimer=null;consent=false;mounted=false;loading=false;if(dialog){try{if(dialog.open)dialog.close()}catch{}dialog.remove();dialog=null}}
 async function checkGate(){if(!active()||!dialog?.open){close();return}const stamp=opening,p=await status();if(stamp!==opening)return;if(!p){close();showButton(false);return}clearTimeout(leaseTimer);leaseTimer=setTimeout(()=>{close();showButton(false)},Math.max(1,p.expiresAt-Date.now()));}
 function makeAd(name){const s=slots[name],a=d.createElement('iframe');a.title='Publicidade Adsterra '+name;a.setAttribute('sandbox','allow-scripts');a.setAttribute('referrerpolicy','no-referrer');a.style.cssText='display:block;border:0;margin:8px auto;width:'+s.width+'px;height:'+s.height+'px;max-width:100%;background:#102030';const opt=JSON.stringify({key:s.key,format:'iframe',height:s.height,width:s.width,params:{}});a.srcdoc='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' https:; frame-src https:; img-src https: data:; style-src \'unsafe-inline\' https:; connect-src https:; font-src https:; base-uri \'none\'; form-action \'none\'"><body style="margin:0;overflow:hidden"><script>var atOptions='+opt+';<\/script><script data-cfasync="false" src="https://bauval.org/22/'+s.key+'"><\/script></body>';return a}
 async function open(){
  if(!active()||dialog||loading)return;loading=true;const stamp=++opening;const p=await status();if(stamp!==opening)return;loading=false;if(!p||!active()){showButton(false);return}
  dialog=el('dialog');dialog.id='arenaAdsterraDialog';dialog.style.cssText='box-sizing:border-box;width:min(96vw,420px);max-width:96vw;max-height:88dvh;overflow:auto;background:#102033;color:#edf5ff;border:1px solid #536e89;border-radius:20px;padding:12px;z-index:2147483647;font:14px system-ui;';
  const h=el('h2','Publicidade opcional'),info=el('p','Apenas para adultos. A Adsterra e os seus parceiros poderão tratar dados do dispositivo e utilizar cookies para publicidade e medição. O jogo funciona normalmente se recusar. Sem recompensas por visualizar ou clicar.');
  const link=el('a','Privacidade da Adsterra');link.href='https://adsterra.com/privacy-policy-managed/';link.target='_blank';link.rel='noopener noreferrer';link.style.color='#a9dcff';
  const label=el('label');label.style.cssText='display:flex;align-items:flex-start;gap:8px;margin:12px 0';const age=el('input');age.type='checkbox';label.append(age,el('span','Declaro ter 18 anos ou mais.'));
  const label2=el('label');label2.style.cssText=label.style.cssText;const choice=el('input');choice.type='checkbox';label2.append(choice,el('span','Consinto que os anúncios externos sejam carregados nesta sessão.'));
  const note=el('p','Nenhum anúncio foi carregado.');note.setAttribute('role','status');
  const controls=el('div');controls.style.cssText='display:grid;gap:8px';const back=el('button','Fechar / recusar');back.type='button';back.style.minHeight='44px';back.addEventListener('click',close);
  const ad=el('div');ad.style.cssText='width:100%;max-width:100%;overflow:hidden';const buttons=['320x50','300x250'].map(name=>{const b=el('button','Mostrar banner '+name.replace('x',' × '));b.type='button';b.disabled=true;b.style.minHeight='44px';controls.append(b);b.addEventListener('click',async()=>{if(!age.checked||!choice.checked||mounted||loading||!active())return;loading=true;const stamp=opening;const fresh=await status();if(stamp!==opening)return;loading=false;if(!fresh||!active()||!age.checked||!choice.checked||ad.clientWidth<slots[name].width){note.textContent='Publicidade indisponível neste momento ou neste ecrã.';return}mounted=consent=true;buttons.forEach(x=>x.disabled=true);ad.append(makeAd(name));note.textContent='Publicidade externa · entrega e receitas são verificadas pela Adsterra.';clearTimeout(leaseTimer);leaseTimer=setTimeout(close,Math.max(1,fresh.expiresAt-Date.now()));timer=setInterval(checkGate,25000)});return b});
  function changed(){if(mounted&&(!age.checked||!choice.checked)){close();return}buttons.forEach(b=>b.disabled=mounted||!age.checked||!choice.checked)}
  age.addEventListener('change',changed);choice.addEventListener('change',changed);
  dialog.append(h,info,link,label,label2,note,controls,ad,back);d.body.append(dialog);dialog.addEventListener('cancel',e=>{e.preventDefault();close()});try{dialog.showModal()}catch{close()}
 }
 btn.addEventListener('click',open);
 const checkVisibility=()=>{if(!active())close();syncHouse();};
 const obs=new w.MutationObserver(checkVisibility);for(const n of [menu,d.querySelector('#app'),d.querySelector('#overlay'),d.querySelector('#arenaModes240')].filter(Boolean))obs.observe(n,{attributes:true,attributeFilter:['class','inert','hidden','style']});
 const fo=new MutationObserver(checkVisibility);fo.observe(frame,{attributes:true,attributeFilter:['inert','style']});document.addEventListener('visibilitychange',checkVisibility);d.addEventListener('visibilitychange',checkVisibility);
 detach=()=>{disposed=true;close();obs.disconnect();fo.disconnect();document.removeEventListener('visibilitychange',checkVisibility);d.removeEventListener('visibilitychange',checkVisibility);btn.remove();house.remove()};
 status().then(p=>{if(!disposed)showButton(!!p)});
}
frame.addEventListener('load',attach);if(frame.contentDocument?.readyState==='complete')attach();
})();
