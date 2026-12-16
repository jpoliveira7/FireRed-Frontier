(()=>{'use strict';
const frame=document.getElementById('game');if(!frame)return;let detach=()=>{};
const url=new URL('./ads/standalone.html',location.href).href;
function attach(){detach();let d;try{d=frame.contentDocument}catch{return}const menu=d?.querySelector('#menu'),dock=menu?.querySelector('.arena259Scroll');if(!dock||d.getElementById('arenaBetaEntry'))return;const w=d.defaultView;if(!w)return;
const added=[];const make=(tag,value)=>{const e=d.createElement(tag);if(value)e.textContent=value;return e};
function link(label){const a=make('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.style.cssText='display:block;text-align:center;color:#d6ebff;padding:10px;min-height:44px;line-height:1.45;font-size:13px;text-decoration:underline';added.push(a);return a}
const card=make('section');card.id='arenaBetaEntry';card.style.cssText='box-sizing:border-box;display:grid;gap:4px;margin:8px 0;padding:12px;border:1px solid #5b88aa;border-radius:12px;background:#142a42;color:#eaf6ff';const title=make('strong','BETA PÚBLICA · VERSÃO DE TESTE');const info=make('small','Gratuito · publicidade paga suspensa · progresso sujeito a alterações.');card.append(title,info,link('Informação e privacidade'));dock.append(card);added.push(card);
const gate=d.querySelector('#trainerGate .tgPanel');if(gate)gate.append(link('Beta pública · informação e privacidade'));
const account=d.querySelector('#account54 section');if(account){const note=make('p','Beta: recomendamos jogar como convidado. Para eliminar a conta na nuvem, utiliza a opção na conta quando disponível.');note.style.cssText='font-size:12px;color:#d6ebff';account.prepend(note,link('Informação sobre dados e contas'));added.push(note)}
detach=()=>added.forEach(e=>e.remove());
}
frame.addEventListener('load',attach);try{if(frame.contentDocument?.readyState==='complete')attach()}catch{}
})();