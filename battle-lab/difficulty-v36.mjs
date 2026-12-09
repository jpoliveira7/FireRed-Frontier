// Difficulty modifies the rival, not the player's movement or attack animations.
export const profiles={
 easy:{label:'Treino',wind:1.75,launch:.34,projectile:6.8,damage:.45,rest:3.7,recovery:.95,move:0.85,range:4.7,interrupt:2.2,pressure:0,aim:0,guard:0,vanish:42},
 normal:{label:'Normal',wind:1.30,launch:.23,projectile:9,damage:.67,rest:2.7,recovery:.70,move:1.35,range:4.5,interrupt:1.75,pressure:.18,aim:.08,guard:.12,vanish:32},
 hard:{label:'Desafio',wind:1.12,launch:.22,projectile:10.2,damage:.87,rest:2.05,recovery:.64,move:1.55,range:4.5,interrupt:1.30,pressure:.45,aim:.16,guard:.28,vanish:28}
};
export const difficulty=k=>profiles[k]||profiles.normal;
export function rivalChoice({profile,player,enemy,charge,active,elapsed,nextEnemy,random=Math.random}){if(elapsed<nextEnemy)return null;const dist=Math.hypot(player.x-enemy.x,player.z-enemy.z);if(active&&!active.hit)return null;if(active&&!charge&&random()>profile.pressure)return null;return {phase:'wind',t:0,x:player.x,z:player.z,kind:'ranged',hit:false,projectile:null,wind:profile.wind,launch:profile.launch};}
export function canEvade(attack,vanish){return vanish>=99.99&&!!attack&&!attack.hit&&(attack.phase==='strike'||attack.phase==='wind'&&attack.t>=Math.max(.15,(attack.wind||1.3)-.35));}
export function rivalGuard(profile,kind,roll){return kind!=='super'&&kind!=='guard'&&roll<profile.guard;}
