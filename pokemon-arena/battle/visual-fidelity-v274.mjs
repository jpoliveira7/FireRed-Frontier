// Preserve GLTF base colour and authored maps; only correct non-metallic starter skin.
export function tunePokemonMaterial(mat,id,srgb){
 if(!mat)return false;
 let changed=false;
 if(mat.map&&mat.map.colorSpace!==srgb){mat.map.colorSpace=srgb;mat.map.needsUpdate=true;changed=true;}
 if([1,2,3,4,5,6,7,8,9,25,26].includes(id)&&mat.isMeshStandardMaterial&&mat.map&&!mat.metalnessMap&&Number.isFinite(mat.metalness)&&mat.metalness>0.15){mat.metalness=0;changed=true;}
 if(changed)mat.needsUpdate=true;
 return changed;
}
export function flameMotion(time,index=0,mode='idle'){
 const t=Number.isFinite(time)?time:0,p=index*.76,e=mode==='attack'||mode==='strike'?1.5:mode==='hit'?.8:1;
 return {x:e*(.13*Math.sin(t*9+p)+.055*Math.sin(t*17+p)),z:e*(.10*Math.sin(t*11-p)+.035*Math.cos(t*23+p)),glow:1+.16*Math.sin(t*12+p)+.09*Math.sin(t*21-p)};
}
