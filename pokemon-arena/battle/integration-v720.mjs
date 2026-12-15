// A committed ranged attack survives a subsequent hit; no new input or damage is granted.
export function preserveProjectile720(active,projectiles,lesson=false){
 return !lesson&&!!active&&['shot','bolt','super'].includes(active.kind)&&active.launched===true&&!active.hit&&projectiles.some(p=>!p.dead&&p.life>0);
}
export function duelSnapshot720({elapsed,player,enemy,active,enemyAttack,energy,vanish,dodge,guard,pHP,eHP}){
 return {elapsed,player:[player.x,player.z],enemy:[enemy.x,enemy.z],attack:active?.kind||'',rival:enemyAttack?.phase||'',energy,vanish,dodge,guard,pHP,eHP};
}
