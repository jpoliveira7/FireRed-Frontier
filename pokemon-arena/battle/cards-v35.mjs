// Original vector compositions layered with the current Pokémon artwork.
// The hand remains four buttons; combat costs and rules are unchanged.
const pal={electric:['#ffe27c','#f4ac37','#553819','#fff6cb'],fire:['#ffad6e','#f05e36','#682b27','#fff0ba'],grass:['#b8ef85','#68bd55','#234d37','#e8ffca'],water:['#a4eaff','#429dde','#173e69','#e3faff'],flying:['#d4f7ff','#73d0e7','#265166','#f0ffff'],dark:['#d6b8ff','#9068cc','#352454','#f2dcff'],normal:['#d6e0e9','#819ab1','#33485e','#f1f7ff']};
const names={bolt:'PRECISÃO',shot:'PROJÉTIL',guard:'DEFESA',super:'SUPREMO'};
const safe=(v)=>String(v).replace(/[^a-zA-Z0-9_-]/g,'');
function art(kind,type,id){const c=pal[type]||pal.normal;const [a,b,d,w]=c;const rings=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke="'+a+'" stroke-width="1.5" opacity=".8"/>';
 const sparks=Array.from({length:12},(_,i)=>{const x=(i*41+id*13)%100,y=(i*29+id*7)%100;return '<circle cx="'+x+'" cy="'+y+'" r="'+(i%3===0?1.7:.7)+'" fill="'+w+'" opacity="'+(.25+i%4*.16)+'"/>';}).join('');
 let shapes='';
 if(kind==='guard'){shapes='<path d="M50 8 88 22 85 60Q78 83 50 96 22 83 15 60L12 22Z" fill="'+b+'" fill-opacity=".09" stroke="'+a+'" stroke-width="2.8"/><path d="M50 15 80 28 78 57Q73 75 50 87" fill="none" stroke="'+w+'" stroke-width="1.2"/>'+rings(50,49,44);}
 else if(type==='electric'&&kind==='bolt'){shapes='<path d="M89 0 57 29 69 36 30 63 44 66 8 100 25 65 15 58 50 35 41 29 68 0Z" fill="'+a+'" opacity=".65"/><path d="M83 0 51 35 61 39 27 68 37 69 11 100" fill="none" stroke="'+w+'" stroke-width="3"/><path d="M53 34 29 22 25 5M32 63 6 54M64 37 91 45 97 64" fill="none" stroke="'+b+'" stroke-width="2.3"/>';}
 else if(type==='electric'&&kind==='shot'){shapes='<circle cx="65" cy="33" r="20" fill="'+b+'" opacity=".25"/>'+rings(65,33,23)+rings(65,33,16)+'<ellipse cx="65" cy="33" rx="29" ry="12" transform="rotate(-35 65 33)" fill="none" stroke="'+w+'" stroke-width="2.7"/><path d="M8 80 47 49M4 57 43 39M33 95 59 59" stroke="'+a+'" stroke-width="2.2" stroke-linecap="round"/>';}
 else if(type==='electric'){shapes='<path d="M18 0 32 22 20 40 43 51 34 72M55 0 40 20 64 36 46 64 68 90M91 0 72 26 88 39 67 72 77 100" stroke="'+w+'" stroke-width="3" fill="none"/>'+rings(50,47,37)+rings(50,47,44);}
 else if(type==='fire'){shapes='<path d="M0 94Q32 61 20 42 46 53 48 13 74 40 66 53 90 43 90 13 111 68 83 94Z" fill="'+b+'" opacity=".68"/><path d="M15 100Q28 58 51 51L44 77Q70 59 80 36 96 74 71 100Z" fill="'+w+'" opacity=".70"/>';}
 else if(type==='water'||type==='flying'){shapes=Array.from({length:4},(_,i)=>'<path d="M-5 '+(28+i*17)+' Q32 '+(3+i*17)+' 64 '+(25+i*13)+' T110 '+(8+i*17)+'" fill="none" stroke="'+(i%2?a:w)+'" stroke-width="'+(2+i*.9)+'" opacity=".78"/>').join('');}
 else if(type==='grass'){shapes=Array.from({length:7},(_,i)=>{let x=10+i*13,y=18+(i*29)%65;return '<path d="M'+x+' '+y+'q-14-14 3-23 13 12-3 23Z" fill="'+a+'" opacity=".66"/><path d="M'+x+' '+y+'l3-17" stroke="'+w+'" stroke-width="1"/>';}).join('');}
 else{shapes=rings(66,37,18)+rings(66,37,30)+rings(66,37,42)+'<path d="M0 96 64 40 7 76M0 54 64 40 15 33" stroke="'+a+'" stroke-width="2" fill="none"/>';}
 const burst=kind==='super'?'<path d="M50 0v15M50 85v15M0 50h15M85 50h15M14 14l12 12M86 14 74 26M14 86l12-12M86 86 74 74" stroke="'+w+'" stroke-width="2.5"/>'+rings(50,50,45):'';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="g"><stop stop-color="'+b+'" stop-opacity=".85"/><stop offset="1" stop-color="'+d+'" stop-opacity=".3"/></radialGradient></defs><rect width="100" height="100" fill="url(#g)"/>'+shapes+burst+sparks+'</svg>';
}
export function cardPresentation(card,id){const kind=safe(card.kind),type=kind==='guard'?'normal':safe(card.type),p=pal[type]||pal.normal;return {kind,type,role:names[kind]||'ATAQUE',palette:p,art:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art(kind,type,id)),label:card.name+' · '+card.cost+' energia'+(kind==='super'?' · requer 100% de carga':'')};}
export function cardState({playing,blocked,energy,reserved,superCharge,active,queue,canQueue,index,card}){
 const queued=queue.includes(index),used=active?.id===index&&active.t<.26;
 const reason=!playing?'PAUSA':blocked?'AGUARDA':queued?'EM FILA':used?'A USAR':index===3&&superCharge<100?'SUPER '+Math.floor(superCharge)+'%':energy<card.cost+reserved?'SEM ENERGIA':active&&(!canQueue||queue.length>=1||index>=2)?'AGUARDA':'PRONTA';
 const disabled=!playing||blocked||energy<card.cost+reserved||(index===3&&superCharge<100)||!!(active&&(!canQueue||queue.length>=1||index>=2));
 return {queued,used,reason,disabled};
}
export function decorateCard(b,card,id){const p=cardPresentation(card,id);b.dataset.kind=p.kind;b.dataset.type=p.type;b.style.setProperty('--skill',p.palette[0]);b.style.setProperty('--skill2',p.palette[1]);b.style.setProperty('--skill-dark',p.palette[2]);b.style.setProperty('--skill-white',p.palette[3]);b.style.setProperty('--skill-art','url("'+p.art+'")');b.querySelector('.label').textContent=card.name;b.querySelector('.cost').textContent=card.cost;b.querySelector('.skill-role').textContent=p.role;b.setAttribute('aria-label',p.label);}
export function updateCard(b,s){b.disabled=s.disabled;b.dataset.status=s.reason;b.classList.toggle('queued',s.queued);b.classList.toggle('used',s.used);b.classList.toggle('available',!s.disabled);b.querySelector('.skill-state').textContent=s.reason;}
