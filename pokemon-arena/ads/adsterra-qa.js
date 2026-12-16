(()=>{'use strict';
if(new URLSearchParams(location.search).get('adsQA')!=='1')return;
const frame=document.getElementById('game');if(!frame)return;
const counts={'320x50':0,'300x250':0,native:0};let cleanup=()=>{};
function attach(){cleanup();let d;try{d=frame.contentDocument}catch{return}const menu=d?.querySelector('#menu'),dock=menu?.querySelector('.arena259Scroll');if(!dock)return;
const w=d.defaultView;if(!w||d.getElementById('arenaAdQA'))return;
const box=d.createElement('section');box.id='arenaAdQA';box.setAttribute('aria-label','Publicidade simulada');box.style.cssText='display:grid;gap:8px;padding:8px 0;max-width:100%;min-width:0;box-sizing:border-box';
const label=d.createElement('small');label.textContent='PUBLICIDADE · TESTE LOCAL';box.append(label);
function slot(name,width,height){const el=d.createElement('div');el.dataset.qaUnit=name;el.textContent='SIMULAÇÃO · '+name;el.style.cssText='display:grid;place-items:center;box-sizing:border-box;background:#152238;color:#dcecff;border:1px dashed #8299ba;border-radius:8px;text-align:center;font:12px system-ui;max-width:100%;margin:auto;width:'+width+';height:'+height;el.setAttribute('aria-label','Publicidade simulada '+name);return el}
const banner=slot('320x50','320px','50px'),medium=slot('300x250','300px','250px'),native=slot('native','100%','100px');box.append(banner);
const toggle=d.createElement('button');toggle.type='button';toggle.textContent='Patrocinadores · teste';toggle.style.cssText='min-height:44px;width:100%';toggle.setAttribute('aria-expanded','false');box.append(toggle);
const extras=d.createElement('div');extras.style.cssText='display:grid;gap:8px;min-width:0';extras.append(medium,native);box.append(extras);
const report=d.createElement('small');report.style.cssText='font:12px system-ui;color:#b9c9df';box.append(report);
const save=d.createElement('button');save.type='button';save.textContent='Exportar relatório QA';save.style.cssText='min-height:44px';box.append(save);dock.append(box);
let expanded=false;const visible=new Set();function setHidden(el,h){el.hidden=h;el.style.display=h?'none':'grid'}
function refresh(){const active=menu.classList.contains('on')&&!d.querySelector('#overlay.on,#overlay.show,#arenaModes240:not([hidden]),dialog[open]')&&!d.querySelector('#app')?.inert&&!frame.inert&&!document.hidden;
setHidden(box,!active);setHidden(extras,!expanded);const width=box.clientWidth;setHidden(banner,width<320);setHidden(medium,width<300);
for(const el of [banner,medium,native]){const r=el.getBoundingClientRect(),scroll=dock.getBoundingClientRect();const now=active&&!el.hidden&&(el===banner||expanded)&&r.width>0&&r.height>0&&r.top>=Math.max(0,scroll.top)&&r.bottom<=Math.min(w.innerHeight,scroll.bottom)&&r.left>=0&&r.right<=w.innerWidth;const key=el.dataset.qaUnit;if(now&&!visible.has(key)){visible.add(key);counts[key]++}else if(!now)visible.delete(key)}report.textContent='Exposições simuladas: '+Object.values(counts).reduce((a,b)=>a+b,0)+' · receita real: não medida'}
toggle.addEventListener('click',()=>{expanded=!expanded;toggle.setAttribute('aria-expanded',String(expanded));refresh()});save.addEventListener('click',()=>{const blob=new Blob([JSON.stringify({schema:1,mode:'simulation',provider:'Adsterra',counts,realImpressions:null,revenue:null},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=d.createElement('a');a.href=url;a.download='arena-adsterra-qa.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
const obs=new w.MutationObserver(refresh);for(const node of [menu,d.querySelector('#app'),d.querySelector('#overlay'),d.querySelector('#arenaModes240')].filter(Boolean))obs.observe(node,{attributes:true,attributeFilter:['class','hidden','inert','style']});const ro=new w.ResizeObserver(refresh);ro.observe(dock);dock.addEventListener('scroll',refresh,{passive:true});w.addEventListener('resize',refresh);document.addEventListener('visibilitychange',refresh);const fo=new MutationObserver(refresh);fo.observe(frame,{attributes:true,attributeFilter:['inert','style']});cleanup=()=>{obs.disconnect();ro.disconnect();fo.disconnect();dock.removeEventListener('scroll',refresh);w.removeEventListener('resize',refresh);document.removeEventListener('visibilitychange',refresh);box.remove()};refresh()}
frame.addEventListener('load',attach);if(frame.contentDocument?.readyState==='complete')attach();
})();
