// One timing boundary for tap and hold; keyboard commands share the visible controls.
export const chargeDelay722=lesson=>lesson?250:400;
export function isAttackTap722(ms,lesson=false){
 return Number.isFinite(ms)&&ms>=0&&ms<=chargeDelay722(lesson);
}
export function keyboardAction722(key,playing){
 if(!playing||typeof key!=='string')return null;
 const direction={ArrowUp:[0,-50],ArrowDown:[0,50],ArrowLeft:[-50,0],ArrowRight:[50,0]}[key];
 if(Array.isArray(direction))return {kind:'move',direction};
 if(key===' ')return {kind:'attack',id:-1};
 if(/^[1-4]$/.test(key))return {kind:'attack',id:Number(key)-1};
 switch(key.toLowerCase()){
  case 'g':return {kind:'guard'};
  case 'd':return {kind:'dodge'};
  case 'u':return {kind:'super'};
  default:return null;
 }
}
