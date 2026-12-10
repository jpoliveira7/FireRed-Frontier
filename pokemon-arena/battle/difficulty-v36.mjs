// Difficulty modifies the rival, not the player's movement or attack animations.
export const profiles={
 easy:{label:'Treino',wind:1.75,launch:.34,projectile:6.8,damage:.45,rest:3.5,recovery:.95,move:0.85,range:4.7,interrupt:2.2,pressure:0,aim:0,guard:0,vanish:42},
 normal:{label:'Normal',wind:1.30,launch:.23,projectile:9,damage:.72,rest:2.25,recovery:.70,move:1.35,range:4.5,interrupt:1.15,pressure:.18,aim:.08,guard:.12,vanish:32},
 hard:{label:'Desafio',wind:1.12,launch:.22,projectile:10.2,damage:.85,rest:1.9,recovery:.64,move:1.55,range:4.5,interrupt:.95,pressure:.45,aim:.16,guard:.28,vanish:28}
};
export const difficulty=k=>profiles[k]||profiles.normal;
function chooseStyle(profile,dist,charge,random){const roll=random();if(profile.pressure>=.35&&charge&&roll<.65)return {kind:"quick",wind:Math.max(.82,profile.wind*.85),launch:profile.launch,velocity:1.10,power:.78,aim:profile.aim};if(profile.pressure>=.15&&dist<3.6&&roll<.32)return {kind:"quick",wind:Math.max(.90,profile.wind*.88),launch:profile.launch,velocity:1.08,power:.82,aim:profile.aim};if(profile.pressure>=.15&&roll>.72)return {kind:"power",wind:profile.wind*1.35,launch:profile.launch+.08,velocity:.85,power:1.22,aim:profile.aim*.7};return {kind:"ranged",wind:profile.wind,launch:profile.launch,velocity:1,power:1,aim:profile.aim}}
export function rivalChoice({profile,player,enemy,charge,active,elapsed,nextEnemy,random=Math.random}){if(elapsed<nextEnemy)return null;const dist=Math.hypot(player.x-enemy.x,player.z-enemy.z);if(active&&!active.hit)return null;if(active&&!charge&&random()>profile.pressure)return null;const melee=dist<=3.35&&dist>=.75&&random()<(profile.meleeChance||0);return {phase:'wind',t:0,x:player.x,z:player.z,hit:false,projectile:null,...(melee?{kind:'melee',wind:Math.max(.85,profile.wind*.88),launch:.38,power:.95,aim:0}:chooseStyle(profile,dist,charge,random))};}
export function canEvade(attack,vanish){return vanish>=99.99&&!!attack&&!attack.hit&&(attack.phase==='strike'||attack.phase==='wind'&&attack.t>=Math.max(.15,(attack.wind||1.3)-.35));}
export function rivalGuard(profile,kind,roll){return kind!=='super'&&kind!=='guard'&&roll<profile.guard;}
