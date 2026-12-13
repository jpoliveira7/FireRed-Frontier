const displayName=n=>String(n).replace(/_([a-f0-9]{12})$/i,'');
let waiting=null,submitted=null,offlineAt=0,lastSync=0,editSlot,page55;
function paintTeam(){
 const lead=pick(),sub=reserve();
 for(const [key,id,label] of [['pokemon',lead,'Titular'],['reserve',sub,'Reserva']]){
  const b=$(key+'Card'),mon=players.get(id);
  b.querySelector('small').textContent=label;
  b.querySelector('strong').textContent=mon?names[id]:key==='reserve'?'Sem reserva':'Sem equipa';
  b.querySelector('span').textContent=mon?'Nv. '+mon.lv:'Escolher';
  const picture=b.querySelector('img');picture.hidden=!mon;
  if(mon&&picture.dataset.id!==String(id)){picture.dataset.id=id;img(picture,id)}
 }
 for(const key of ['ranked','casual','room','join'])$(key).disabled=!!waiting||!!submitted||!players.has(lead);
 $('pokemon').disabled=!!waiting||!!submitted||!players.size;
 $('reserve').disabled=!!waiting||!!submitted||players.size<2;
 for(const key of ['pokemon','reserve'])$(key+'Card').disabled=$(key).disabled;
}
function drawPicker(){
 const ids=[...players.keys()].filter(id=>editSlot==='pokemon'||id!==pick());
 if(editSlot==='reserve')ids.unshift(0);
 const total=Math.ceil(ids.length/6);
 text('pickerTitle',editSlot==='pokemon'?'Titular':'Reserva');
 text('pages55',(page55+1)+' / '+total);
 $('prev55').disabled=!page55;$('next55').disabled=page55+1>=total;
 $('choices55').replaceChildren(...ids.slice(page55*6,page55*6+6).map(id=>{
  const b=document.createElement('button'),pic=new Image();
  if(id){img(pic,id);pic.alt='';b.append(pic)}
  b.append(id?names[id]+' · Nv. '+players.get(id).lv:'Sem reserva');
  b.setAttribute('aria-pressed',String(+$(editSlot).value===id));
  b.onclick=()=>{if(!waiting&&!submitted&&!match){$(editSlot).value=id;if(editSlot==='pokemon')selectedPokemon(reserve());paintTeam()}$('picker55').close()};
  return b
 }));
}
for(const key of ['pokemon','reserve'])$(key+'Card').onclick=()=>{editSlot=key;page55=0;drawPicker();$('picker55').showModal()};
$('prev55').onclick=()=>{page55--;drawPicker()};$('next55').onclick=()=>{page55++;drawPicker()};
$('close55').onclick=()=>$('picker55').close();
$('reserve').onchange=paintTeam;
function clock55(){
 if(waiting){
  const sec=Math.floor((Date.now()-waiting.start)/1000);
  text('queue',(waiting.code?'Sala · '+waiting.code:waiting.mode==='ranked'?'Competitiva':'Casual')+' · '+waiting.size+' · '+sec+' s'+(sec>=30&&!waiting.code?' — Ainda à procura. Podes cancelar.':''));
 }
 if(offlineAt&&logged){
  const sec=Math.floor((Date.now()-Math.max(lastSync,offlineAt))/1000);
  text('connection',lastSync>offlineAt&&Date.now()-lastSync<3500?'Ligação limitada':match&&!match.result?'Reconexão · ~'+Math.max(0,30-sec)+' s':'A reconectar…');
 }
}
setInterval(clock55,500);
function queue55(s){
 const pending=s.queued||s.room;
 if(pending&&!waiting){
  const team=s.selection||submitted;
  if(team&&players.has(team.pokemon)){$('pokemon').value=team.pokemon;selectedPokemon(team.reserve)}
  waiting={start:Date.now()-(s.elapsedMs||0),mode:s.queued,code:s.room,size:s.queued==='ranked'?'1v1':team?(team.reserve?'2v2':'1v1'):'em espera'};
 }
 if(!pending)waiting=null;
 if(waiting||match)$('picker55').close();
 show('cancel',!!waiting);text('cancel',s.room?'Fechar sala':'Cancelar procura');
 if(!pending)text('queue','');else clock55();
 paintTeam();
}
async function submit55(path,mode){
 const team=selection(mode);
 submitted=team;paintTeam();
 try{render(await api(path,{...team,mode,...(path==='join'?{code:$('code').value}:{})}))}
 finally{submitted=null;paintTeam()}
}
function tactics55(m){
 const f=m.fighters[m.side],other=m.fighters[1-m.side],d=Math.hypot(f.x-other.x,f.z-other.z);
 const map=$('map55');
 map.hidden=$('viewStatus').hidden&&!!view;
 for(const [i,p] of [f,other].entries()){
  const marker=map.children[i];
  marker.style.left=(50+Math.max(-39,Math.min(39,p.x*7)))+'%';
  marker.style.top=(50+Math.max(-33,Math.min(33,p.z*9)))+'%';
  marker.textContent=i?'R':'T';marker.title=(i?'Rival':'Tu')+' · '+(names[p.id]||p.id);
 }
 for(const b of $('actions').children){
  const a=b.dataset.action,range={strike:2.6,skill:4.2,heavy:6}[a];
  b.classList.toggle('far55',!!range&&d>range);
  const cd=a==='swap'?f.swapCD:0;
  b.dataset.wait=cd>0?(cd*.25).toFixed(1)+' s':'';
 }
 text('distance',d.toFixed(1)+' m · '+(f.cool?'Recarga '+(f.cool*.25).toFixed(1)+' s':d>6?'Aproxima-te':d>4.2?'Ataque forte':d>2.6?'Médio alcance':'Curto alcance'));
}
