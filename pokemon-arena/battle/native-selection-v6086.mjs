// Visual-only native clip selection and timeline. Does not write combat state.
const unit=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
const normal=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const strikeModes=new Set(['rush','attack','wind','strike']);
const physical=/soco|punho|chute|pontape|martelo|garra|lamina|espada|corte|mordida|presa|cabecada|bicada|investida|tackle|punch|kick|hammer|slash|claw|bite|headbutt|horn|body slam|corpo a corpo|pancada/;
const ranged=/raio|relampago|trovao|lanca.chamas|canhao|jato|pulso|onda|bola|esfera|shuriken|laser|beam|blast|pulse|wave|ball|thunder|flamethrower|hydro|solar|psiquic/;
const charged=/canhao|lanca.chamas|raio solar|jato continuo|hidro|beam|flamethrower|sustained|charged|laser|hyper beam/;
const alternate=/salt|aereo|aerial|jump|leap|spin|giro|rodop|duplo|double|twin|chute|kick|mergulho|dive|slam|pounce|pancada|martelo gigante/;
const direct=/reto|direto|straight|forward|combo|rapido|quick|investida|headbutt|cabecada/;
const speciesChoices={
  959:[[/martelo gigante|gigaton hammer|esmag|slam/,7],[/martelo|hammer/,6]],
  658:[[/shuriken|jato|pulso|onda/,8],[/aereo|giro|spin|acrobacia/,7],[/palma|punho|soco/,6]],
  128:[[/investida|tackle|chifre|horn|cabecada/,6],[/giro|coice|buck/,7]],
  214:[[/investida|megahorn|mega chifre|lunge/,7],[/chifre|horn/,6]],
  701:[[/chute|kick/,6],[/mergulho|dive|salto|jump/,7]],
  1006:[[/dupl|twin|double/,7],[/corte|espada|lamina|slash/,6]],
  296:[[/combo|socos|punch combo/,6],[/investida|lung|tackle/,7]]
};
export function nativeAttack6086(id,mode,m={},clips=[]){
 if(!strikeModes.has(mode))return null;
 const n=normal(m.attackName),kind=m.kind||'',style=Math.abs(Math.trunc(Number.isFinite(m.style)?m.style:0));
 let i;
 // A ranged move named like a sword projectile must stay ranged.
 const isRanged=ranged.test(n),isPhysical=physical.test(n)&&!isRanged;
 const melee=mode==='rush'||['basic','rush','melee','lunge'].includes(kind)||(kind==='super'&&isPhysical);
 if(melee){
  i=style%2?7:6;
  if(alternate.test(n))i=7;else if(direct.test(n))i=6;
  for(const [re,index] of speciesChoices[id]||[]){if(index<8&&re.test(n)){i=index;break}}
 }else{
  i=kind==='super'||charged.test(n)?9:8;
  // A quick projectile should not use the sustained loop unless explicitly a charged super.
  if(kind!=='super'&&!charged.test(n)&&/rapido|quick|brasa|ember|semente|seed/.test(n))i=8;
 }
 const fallback=melee?(style%2?7:6):kind==='super'?9:8;
 if(clips.length&&!clips[i])i=clips[fallback]?fallback:clips.findIndex((c,j)=>j>=6&&j<=9&&!!c);
 if(i<0)return null;
 return {index:i,phase:unit(m.ap),loop:false,melee};
}
export function nativeReaction6086(mode,age,m={},fallDuration=1){
 const a=Math.max(0,Number.isFinite(age)?age:0),duration=Math.max(.15,Number.isFinite(fallDuration)?fallDuration:1);
 if(mode==='faint'||mode==='ko'||mode==='lose')return a<duration?{index:12,loop:false,phase:unit(a/duration)}:{index:13,loop:true,phase:null};
 if(mode==='hit')return {index:(m.hpRatio<.2||m.kick>.32)?11:10,loop:false,phase:Number.isFinite(m.hitProgress)?unit(m.hitProgress):null};
 if(mode==='win')return {index:14,loop:false,phase:null};
 return null;
}
export function nativeBlendKey6086(mode,name,m={}){
 return strikeModes.has(mode)?'attack|'+name+'|'+(m.attackName||'')+'|'+(m.style||0):mode+'|'+name;
}
