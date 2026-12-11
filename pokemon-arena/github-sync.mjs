const REPO='jpoliveira7/FireRed-Frontier',BRANCH='pokemon-arena-legends',ROOT='pokemon-arena/',API='https://api.github.com/repos/'+REPO,RAW='https://raw.githubusercontent.com/'+REPO+'/';
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const valid=v=>typeof v==='string'&&/^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(v);
export function compare(a,b){if(!valid(a)||!valid(b))throw Error('Versão inválida');const x=a.split('.').map(Number),y=b.split('.').map(Number);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]}
export function baseVersion(html){const v=html.match(/\bBASE='(\d+\.\d+\.\d+)'/)?.[1];if(!valid(v))throw Error('Não foi possível identificar a versão publicada.');return v}
export function localVersion(base,state){const a=state?.active;return a&&valid(a.version)&&typeof a.html==='string'&&compare(a.version,base)>0?a:null}
export function promote(index,sw,from,to){if(baseVersion(index)!==from||compare(to,from)<=0||!sw.includes("VERSION='"+from+"'"))throw Error('Versões incompatíveis.');return {index:index.replace("BASE='"+from+"'","BASE='"+to+"'").replaceAll('Versão publicada '+from,'Versão publicada '+to).replaceAll('Versão publicada: '+from,'Versão publicada: '+to).replaceAll('PREMIUM EXPERIENCE · '+from,'PREMIUM EXPERIENCE · '+to),sw:sw.replace("VERSION='"+from+"'","VERSION='"+to+"'")}}
const table=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
export function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
export function zipStore(entries){
 if(entries.size>65535)throw Error('Demasiados ficheiros.');
 const local=[],central=[];let offset=0,dirSize=0;
 for(const [name,value] of entries){
  if(!name||name.startsWith('/')||name.includes('\\')||name.split('/').some(s=>!s||s==='..'||s==='.'))throw Error('Caminho inválido.');
  const n=enc.encode(name),data=typeof value==='string'?enc.encode(value):value instanceof Uint8Array?value:new Uint8Array(value),size=data.byteLength,crc=crc32(data);
  if(n.length>65535||offset+30+n.length+size>0xffffffff)throw Error('ZIP demasiado grande.');
  const l=new Uint8Array(30+n.length),lv=new DataView(l.buffer),c=new Uint8Array(46+n.length),cv=new DataView(c.buffer);
  lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x800,true);lv.setUint16(12,33,true);lv.setUint32(14,crc,true);lv.setUint32(18,size,true);lv.setUint32(22,size,true);lv.setUint16(26,n.length,true);l.set(n,30);
  cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x800,true);cv.setUint16(14,33,true);cv.setUint32(16,crc,true);cv.setUint32(20,size,true);cv.setUint32(24,size,true);cv.setUint16(28,n.length,true);cv.setUint32(42,offset,true);c.set(n,46);
  local.push(l,data);central.push(c);offset+=l.length+size;dirSize+=c.length;
 }
 if(offset+dirSize+22>0xffffffff)throw Error('ZIP demasiado grande.');
 const end=new Uint8Array(22),ev=new DataView(end.buffer);ev.setUint32(0,0x06054b50,true);ev.setUint16(8,entries.size,true);ev.setUint16(10,entries.size,true);ev.setUint32(12,dirSize,true);ev.setUint32(16,offset,true);return new Blob([...local,...central,end],{type:'application/zip'});
}
async function request(path,{token='',method='GET',body}={}){
 const headers={Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'};if(token)headers.Authorization='Bearer '+token;if(body)headers['Content-Type']='application/json';
 const r=await fetch(API+path,{method,headers,body:body?JSON.stringify(body):undefined,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error('GitHub HTTP '+r.status+(r.status===401||r.status===403?' · verifica o token, permissões ou limite de pedidos.':''));
 return r.json();
}
async function bytes(url){const r=await fetch(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error('Não foi possível obter '+new URL(url,location.href).pathname+' ('+r.status+').');return new Uint8Array(await r.arrayBuffer())}
async function readState(){
 const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('pokemon-arena-updates-v1',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('packages'))r.result.createObjectStore('packages')};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Armazenamento ocupado.'))});
 try{return await new Promise((resolve,reject)=>{const tx=db.transaction('packages','readonly'),r=tx.objectStore('packages').get('current');r.onsuccess=()=>resolve(r.result||{});r.onerror=()=>reject(r.error);tx.onabort=()=>reject(tx.error)})}finally{db.close()}
}
async function verify(a){if(!a)return;if(!/^\s*<!doctype\s+html\s*>/i.test(a.html)||!/<\/html>\s*$/i.test(a.html)||!/<script[\s>]/i.test(a.html))throw Error('HTML local incompleto.');const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(a.html))),b=>b.toString(16).padStart(2,'0')).join('');if(digest!==a.hash)throw Error('Integridade do HTML local não confirmada.')}
const modelSpecs=[[94,"final-models-v323","Gengar"],[93,"final-models-v323","Haunter"],[82,"final-models-v323","Magneton"],[58,"final-models-v323","Growlithe"], [52,'final-models-v323','Meowth'],[478,'final-models-v323','Froslass'],[384,'final-models-v323','Rayquaza'],[1000,'final-models-v323','Gholdengo'],[887,'final-models-v323','Dragapult'],[937,'final-models-v323','Ceruledge'],[936,'final-models-v323','Armarouge'],[778,'mimikyu-native-v3120','Mimikyu'],[4,'charmander-native-v315','Charmander'],[25,'pikachu-stadium-v311','Pikachu'],[6,'charizard-native-v313','Charizard'],[150,'mewtwo-native-v314','Mewtwo'],[183,'marill-native-v317','Marill'],[133,'eevee-native-v318','Eevee'],[147,'dratini-native-v319','Dratini'],[132,'ditto-native-v3110','Ditto'],[246,'larvitar-native-v3113','Larvitar'],[417,'pachirisu-native-v3114','Pachirisu'],[248,'tyranitar-native-v3115','Tyranitar'],[448,'lucario-native-v3118','Lucario']];
async function getModels(entries,report){const installed=[],missing=[];for(const [id,path,name] of modelSpecs){report('A verificar modelo local '+name+'…');try{const m=await import('./battle/'+path+'.mjs?v=31200');const modern=id===25?await import('./battle/pikachu-native-v351.mjs?v=351000').then(x=>x.loadPikachu351()):null;const data=modern||await m['load'+name]();if(data instanceof ArrayBuffer){const filename=modern?(modern.byteLength===5453980?'Pikachu-35.1-combate.glb':'pikachu 2.glb'):m[name.toUpperCase()+'_FILE'];if(!filename||!(/^[^/\\]+\.glb$/i.test(filename)))throw Error('Nome de modelo inválido');const key='local-models/'+id+'-'+filename;entries.set(key,data);installed.push({id,name,file:key,sha256:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('')})}else missing.push(name)}catch{missing.push(name)}}return {installed,missing}}
async function context(token=''){
 const state=await readState(),localIndex=dec.decode(await bytes(new URL('./index.html',location.href))),base=baseVersion(localIndex),active=localVersion(base,state);await verify(active);
 const head=await request('/git/ref/heads/'+BRANCH,{token}),sha=head.object.sha;
 const index=dec.decode(await bytes(RAW+sha+'/'+ROOT+'index.html')),remote=baseVersion(index);
 return {state,base,active,sha,remote,index,version:active?.version||base};
}
function requireSameBase(c){if(c.remote!==c.base)throw Error('GitHub está em '+c.remote+' e este dispositivo tem base '+c.base+'. Atualiza a página e compara novamente; nenhuma versão foi substituída.')}
async function fullExport(c,report){
 requireSameBase(c);
 const tree=await request('/git/trees/'+c.sha+'?recursive=1');if(tree.truncated)throw Error('Lista de ficheiros incompleta.');
 const files=tree.tree.filter(x=>x.type==='blob'&&x.path.startsWith(ROOT));if(!files.length||files.length>1000||files.reduce((s,x)=>s+x.size,0)>150*1024*1024)throw Error('Fonte demasiado grande para exportar no dispositivo.');
 const entries=new Map();let next=0,done=0;
 await Promise.all(Array.from({length:4},async()=>{while(next<files.length){const f=files[next++],d=await bytes(RAW+c.sha+'/'+f.path.split('/').map(encodeURIComponent).join('/'));if(d.length!==f.size)throw Error('Tamanho divergente: '+f.path);entries.set(f.path,d);report('A obter código e recursos · '+(++done)+'/'+files.length)}}));
 if(c.active){const sw=dec.decode(entries.get(ROOT+'sw.js')),p=promote(c.index,sw,c.base,c.version);entries.set(ROOT+'index.html',p.index);entries.set(ROOT+'sw.js',p.sw);entries.set(ROOT+'game.html',c.active.html)}
 const previous=c.state.previous;if(previous&&valid(previous.version)){await verify(previous);entries.set('local-backup/previous-game.html',previous.html)}
 const models=await getModels(entries,report);
 entries.set('arena-snapshot.json',JSON.stringify({format:1,app:'pokemon-arena',version:c.version,publishedBase:c.base,sourceCommit:c.sha,localHtml:!!c.active,previousVersion:previous?.version||null,models:models.installed,unavailableModels:models.missing,created:new Date().toISOString()},null,2));
 entries.set('LEIA-ME.txt','Cópia de segurança completa da pasta pokemon-arena e dos modelos locais verificados.\nNão contém progresso ou credenciais. Não instalar este ZIP como atualização.\nOs GLB em local-models são privados e podem exigir autorização para redistribuição. Para os recuperar, importa cada modelo no respetivo importador do jogo, usando os ficheiros originais (o prefixo numérico pode ser removido).\nCódigo de origem: https://github.com/'+REPO+'/tree/'+c.sha+'/pokemon-arena\n');
 report('A preparar ZIP…');return {blob:zipStore(entries),models};
}
export function changeFiles(c,sw){if(!c.active)return [];requireSameBase(c);const p=promote(c.index,sw,c.base,c.version);return [{path:ROOT+'game.html',mode:'100644',type:'blob',content:c.active.html},{path:ROOT+'index.html',mode:'100644',type:'blob',content:p.index},{path:ROOT+'sw.js',mode:'100644',type:'blob',content:p.sw}]}
async function publish(c,token,report){
 requireSameBase(c);if(!c.active)return null;
 const commit=await request('/git/commits/'+c.sha,{token}),sw=dec.decode(await bytes(RAW+c.sha+'/'+ROOT+'sw.js')),changes=changeFiles(c,sw);
 report('A criar commit de revisão…');
 const tree=await request('/git/trees',{token,method:'POST',body:{base_tree:commit.tree.sha,tree:changes}});
 const created=await request('/git/commits',{token,method:'POST',body:{message:'Arena: sincronizar versão local '+c.version,tree:tree.sha,parents:[c.sha]}});
 const fresh=await request('/git/ref/heads/'+BRANCH,{token});if(fresh.object.sha!==c.sha)throw Error('GitHub avançou durante a operação. Compara e tenta de novo.');
 const branch='arena-sync/v'+c.version+'-'+Date.now();
 await request('/git/refs',{token,method:'POST',body:{ref:'refs/heads/'+branch,sha:created.sha}});
 return {branch,sha:created.sha,url:'https://github.com/'+REPO+'/compare/'+BRANCH+'...'+branch+'?expand=1'};
}
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id);let busy=false;
 const status=(s,error=false)=>{$('status').textContent=s;$('status').dataset.error=error?'1':'0'};
 const show=c=>{$('version').textContent='Neste dispositivo: '+c.version+' · base '+c.base+' · GitHub: '+c.remote+ (c.active?' · HTML local':' · sem HTML local mais recente')};
 const receipt=()=>{try{const r=JSON.parse(localStorage.getItem('arena-github-sync-receipt')||'null');if(r)$('receipt').textContent='Última sincronização: '+r.version+' · '+r.sha.slice(0,10)}catch{}};
 async function run(fn){if(busy)return;busy=true;for(const id of ['refresh','export','publish','optimize'])$(id).disabled=true;try{await fn()}catch(e){status(e.message||'Operação não concluída.',true)}finally{busy=false;for(const id of ['refresh','export','publish','optimize'])$(id).disabled=false}}
 try{$('autoOptimize').checked=localStorage.getItem('arena-auto-optimize-v3119')==='1'}catch{}
 $('autoOptimize').onchange=()=>{try{localStorage.setItem('arena-auto-optimize-v3119',$('autoOptimize').checked?'1':'0')}catch{status('Não foi possível guardar a preferência.',true);$('autoOptimize').checked=false}};
 $('optimize').onclick=()=>run(async()=>{if(!confirm('Guardaste a cópia original dos modelos? A compactação substitui os GLB locais.'))return;let before=0,after=0,done=0;const failures=[];const out=$('optimizeStatus');for(const [,path,name] of modelSpecs){out.textContent='A verificar '+name+'…';await new Promise(r=>setTimeout(r,0));try{const m=await import('./battle/'+path+'.mjs?v=31200');if(!m['optimize'+name])continue;const result=await m['optimize'+name]();if(result){done++;before+=result.before;after+=result.after}}catch(e){failures.push(name+': '+e.message)}}out.textContent=done+' modelos verificados · '+((before-after)/1000000).toFixed(2)+' MB libertados. '+(failures.length?'Falhas: '+failures.join('; '):'Concluído.');status(out.textContent,!!failures.length)});
 $('refresh').onclick=()=>run(async()=>{status('A comparar…');const c=await context();show(c);status(c.remote===c.base?(c.active?'Existe uma atualização HTML local para sincronizar.':'Código-base sincronizado; os modelos locais são independentes.'):'A base publicada e o GitHub são diferentes. Não será feita substituição.')});
 $('export').onclick=()=>run(async()=>{status('A identificar a versão…');const c=await context();show(c);const {blob,models}=await fullExport(c,status);const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Pokemon-Arena-'+c.version+'-Copia-Completa.zip';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),120000);status('ZIP preparado · '+models.installed.length+' modelos locais incluídos. '+models.missing.length+' indisponíveis ou não instalados: '+models.missing.join(', ')+'. Confirma o ficheiro em Ficheiros/Downloads.')});
 $('publish').onclick=()=>run(async()=>{if(!$('confirm').checked)throw Error('Confirma a publicação de código no repositório público.');let token=$('token').value.trim();$('token').value='';if(!token)throw Error('Introduz um token GitHub com permissão de escrita.');try{status('A validar versão e permissões…');const c=await context(token);show(c);const result=await publish(c,token,status);if(!result){status('O código já corresponde à versão-base. Os GLB permanecem locais; exporta a cópia completa para os guardar.');return}try{localStorage.setItem('arena-github-sync-receipt',JSON.stringify({version:c.version,sha:result.sha}))}catch{}receipt();const a=$('result');a.href=result.url;a.textContent='Abrir comparação / criar pull request no GitHub';a.hidden=false;status('Ramo criado: '+result.branch+'\nCommit '+result.sha+'\nAinda não publicado no Render. Revê e integra o ramo para publicar.')}finally{token='';$('confirm').checked=false}});
 receipt();$('refresh').click();
}
