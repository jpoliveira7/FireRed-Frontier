// Arena 40.5 — PokeAPI pokemon.csv (heights in decimetres, Gimmighoul roaming = form 10263).
// All approved models use one uniform factor per mesh, with one world unit per metre.
// Long-bodied species use longest mesh axis as a pose-span approximation to Pokédex length.
export const dexDecimetres405=Object.freeze({"669":1,"185":12,"334":11,"172":3,"704":3,"453":7,"192":8,"4":6,"6":17,"25":4,"52":4,"57":10,"58":7,"59":19,"68":16,"80":16,"82":10,"88":9,"93":16,"94":15,"100":5,"123":15,"128":14,"132":3,"133":3,"147":18,"149":22,"150":20,"151":4,"156":9,"157":17,"183":4,"194":4,"195":14,"196":9,"197":10,"200":7,"203":15,"214":15,"215":9,"242":15,"246":6,"248":20,"296":10,"331":4,"333":4,"335":13,"382":45,"383":35,"384":70,"417":4,"418":7,"447":7,"448":12,"454":13,"478":13,"479":3,"637":16,"658":15,"701":8,"706":20,"744":5,"745":8,"778":2,"887":30,"936":15,"937":16,"959":7,"999":1,"1000":12,"1006":14,"10152":8});
const long405=new Set([147,382,384,887]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function modelScale405(id,box,legacyHeight=1.4){
 const metres=(dexDecimetres405[id]||0)/10;
 const axis=long405.has(id)?Math.max(box.x,box.y,box.z):box.y;
 return metres>0&&Number.isFinite(axis)&&axis>1e-5?metres/axis:legacyHeight/Math.max(.0001,box.y);
}
export function dimensions405(id,box,legacyHeight=1.4){
 const scale=modelScale405(id,box,legacyHeight);
 return {scale,height:box.y*scale,width:Math.max(box.x,box.z)*scale};
}
export function radius405(width,height){return clamp(Math.min(width*.34,height*.64+.16),.055,2.4);}
export function spacing405(a,b){
 const ra=radius405(a.width,a.height),rb=radius405(b.width,b.height),contact=ra+rb+.10;
 const idle=Math.max(2.65,contact+clamp(1.10+(a.height+b.height)*.30,1.1,2.25));
 return {contact,idle,preferred:Math.min(7,idle+.65),playerRadius:ra,enemyRadius:rb};
}
