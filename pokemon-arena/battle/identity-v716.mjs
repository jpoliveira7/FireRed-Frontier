// Battle identity: existing moves and attributes, no invented learned moves or free damage.
const cap=(x,a,b)=>Math.max(a,Math.min(b,x));
const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const groups={speed:[25,52,94,100,196,215,335,418,658,701,745,887,10152],power:[57,68,123,128,185,214,248,296,448,454,937,959,1006],tank:[80,82,143,183,195,197,242,331,382,706,778,1000],caster:[4,6,9,147,149,150,151,157,203,334,383,384,478,479,637,936]};
export function identityProfile716(mon={}){
 const id=Number(mon.id),speed=Number.isFinite(mon.speed)?mon.speed:(mon.base?.[3]??70),family=Object.keys(groups).find(k=>groups[k].includes(id))||(speed>=95?'speed':speed<=40?'tank':mon.types?.includes('fighting')?'power':'caster');
 const style={speed:[.91,1.10,.91],power:[1.02,1.00,1.02],tank:[1.08,.94,1.10],caster:[.98,1.04,.98]}[family];
 const tempo=cap(1-(speed-70)*.0011,.91,1.09);
 return {family,tempo:cap(tempo*style[0],.84,1.15),projectile:style[1],recovery:style[2]};
}
export function moveKind716(card){
 if(!card||card.kind==='super'||card.kind==='guard'||card.academy)return card?.kind;
 const n=norm(card.name);
 if(/investida|cabecada|soco|punho|karate|palma|bicada|pancada|martelo|garra|mordida|dentada|chute|corpo a corpo|acelerrocha|ataque rapido|ataque de asa|corte|tackle|scratch|punch|kick|bite/.test(n)&&!/onda|pulso|tempestade|raio|vacuo|vento|folha navalha|estrela|agua|bomba|lamina amarga/.test(n))return 'rush';
 return card.kind;
}
export function moveTiming716(card,mon){
 if(!card||!['basic','rush','shot','bolt'].includes(card.kind))return card?.dur;
 return cap(card.dur*identityProfile716(mon).tempo,.40,2.4);
}
export function rivalMove716(mon,cards,kind,last='',typeFactor=()=>1,defTypes=[]){
 const desired=kind==='melee'?['rush','basic']:kind==='quick'?['shot','bolt']:['bolt','shot'];
 const pool=(cards||[]).filter(c=>c&&desired.includes(moveKind716(c))&&c.name&&c.type);
 if(!pool.length)return {name:kind==='melee'?'Ataque básico':'Descarga rápida',type:'normal',kind:kind==='melee'?'basic':'shot',fallback:true};
 const ranked=pool.map((c,i)=>({c,i,score:Math.min(2,typeFactor(c.type,defTypes))*.65+(moveKind716(c)===desired[0]?.45:0)+(c.name!==last?.60:0)})).sort((a,b)=>b.score-a.score||a.i-b.i);
 return ranked[0].c;
}
export function projectileIdentity716(p,mon){const k=identityProfile716(mon).projectile;return {...p,vx:p.vx*k,vz:p.vz*k};}
