// Presentation only: no changes to simulation, resources, hitboxes or input.
const unit=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
const pulse=x=>Math.sin(Math.PI*unit(x));
export function exchange715({active,enemyAttack,dodge=0,enemyEvade,fx=[],reduceMotion=false,sequence=false}){
 const rival=!!enemyAttack&&!enemyAttack.hit&&['wind','strike'].includes(enemyAttack.phase),own=!!active&&!active.hit&&active.kind!=='guard';
 const clash=fx.findLast(f=>f.clash715&&f.t>=0&&f.t<.26);
 if(reduceMotion||sequence)return {shot:'',weight:0,back:0,lift:0,focus:0};
 if(clash){const w=(1-unit(clash.t/.26))**2;return {shot:'clash715',weight:w,back:.42*w,lift:.14*w,focus:0};}
 if(own&&rival&&active.kind!=='super'){const w=Math.max(.24,pulse(active.t/active.dur),enemyAttack.phase==='wind'?pulse(enemyAttack.t/enemyAttack.wind):.68);return {shot:'exchange715',weight:w,back:.30*w,lift:.12*w,focus:0};}
 if(enemyEvade){const w=pulse(1-enemyEvade.left/.58);return {shot:'rival-dodge715',weight:w,back:.18*w,lift:.04*w,focus:.055*w};}
 if(rival&&enemyAttack.phase==='strike'&&enemyAttack.kind==='melee'){const w=pulse(enemyAttack.t/1.02);return {shot:'rival-rush715',weight:w,back:.16*w,lift:.055*w,focus:.065*w};}
 return {shot:'',weight:0,back:0,lift:0,focus:0};
}
export function eventGeometry715(f,height=1,low=false,reduced=false){
 const rings=[],rays=[];if(!f||!Number.isFinite(f.x+f.z+f.t)||f.t<0||reduced)return {rings,rays};
 const clash=!!f.clash715,block=!!f.blocked,evade=!!f.evade715;
 if(!clash&&!block&&!evade)return {rings,rays};
 const dur=clash?.32:block?.24:.28,u=unit(f.t/dur);if(u>=1)return {rings,rays};
 const h=Math.max(.20,Math.min(2.1,height)),alpha=(1-u)**1.5,color=clash?[.95,.76,.38]:block?[.39,.84,1]:[.66,.94,1];
 const n=low?8:12,r=(.17+u*(clash?1.1:.7))*Math.min(1.45,h+.3);
 const y=Math.max(.12,h*.52),cx=f.x,cz=f.z;
 for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;const pt=(q)=>[cx+Math.cos(q)*r,y+Math.sin(q)*r*.55,cz+Math.sin(q)*r*.68];rings.push({a:pt(a),b:pt(b),color,alpha:alpha*.8});if(clash&&i%2===0)rays.push({a:pt(a),b:[cx+Math.cos(a)*(r+.32*h),y+Math.sin(a)*(r+.32*h)*.55,cz+Math.sin(a)*(r+.32*h)*.68],color,alpha:alpha*.9});}
 return {rings,rays};
}
export function trail715({fighter,side=1,progress,height=1,low=false,reduced=false}){
 if(reduced||!fighter||!Number.isFinite(fighter.x+fighter.z)||progress<=0||progress>=1)return [];
 const w=pulse(progress),n=low?3:6,h=Math.max(.2,Math.min(2,height));return Array.from({length:n},(_,i)=>({x:fighter.x-side*(.13+i*.08)*w,z:fighter.z,y:h*(.25+i*.065),size:(.025+.007*i)*w,alpha:.52*w*(1-i/n)}));
}
