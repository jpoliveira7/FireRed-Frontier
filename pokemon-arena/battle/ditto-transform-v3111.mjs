// Transform changes combat form, never the persistent fighter identity.
const forms=new WeakMap();
export const formOf=f=>forms.get(f)?.form||f;
export const transformed=f=>forms.has(f);
const fields=['types','attacks','academyCards','atk','def','speed'];
export function transformDitto(f,target){
 if(f?.id!==132||!target||target.id===132||transformed(f)||f.hp<=0||target.hp<=0)return false;
 const snapshot=Object.fromEntries(fields.map(k=>[k,f[k]]));
 const form={id:target.id,shiny:!!target.shiny,name:target.name};
 const scale=(f.level||5)/(target.level||5);
 const statScale=Math.max(.65,Math.min(1.35,Math.sqrt(scale)));
 forms.set(f,{snapshot,form});
 f.types=[...target.types];f.attacks=target.attacks.map(a=>[...a]);f.academyCards=null;
 for(const k of ['atk','def','speed'])f[k]=Math.max(1,target[k]*statScale);
 return true;
}
export function revertDitto(f){const s=forms.get(f);if(!s)return false;Object.assign(f,s.snapshot);forms.delete(f);return true;}
export function transformCards(f,base){
 if(f.id!==132||transformed(f))return base;
 return base.map((c,i)=>i===3?{name:'Transformação',type:'normal',cost:20,dmg:0,dur:1,kind:'super',transform:true}:c);
}
export function copyModelTeams(teams){
 return teams.map((team,side)=>{const copy=team.some(f=>f.id===132)?teams[1-side].filter(f=>f.id!==132):[];
 return [...new Map(copy.map(f=>[f.id+':'+!!f.shiny,{id:f.id,shiny:!!f.shiny}])).values()];});
}
