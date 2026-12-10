// Optional game-ready GLBs. Entries must be individually approved after a visual review.
// Use the import tool to prepare an entry with local assets and an explicit clip map.
// No external asset is implicitly licensed or added by this module.
export const nativeModels=Object.freeze({});
export const coreNativeActions=Object.freeze(['idle','run','back','left','right','dodge','guard','hit','intro','win','faint','charge','cross','vacuum','ultimate','chop','uppercut','hook','flurry','shoulder','jab','rush','quick-wave','pulse-start']);
export function nativeModelCandidate(id,shiny,registry=nativeModels){
 if(id!==68)return null;
 const key=String(id)+(shiny?':shiny':':normal'),v=registry[key];
 if(!v||v.approved!==true||typeof v.file!=='string'||!/^native-models\/[a-z0-9._-]+\.glb$/i.test(v.file)||typeof v.source!=='string'||!v.source.trim()||typeof v.rights!=='string'||!v.rights.trim())return null;
 if(!Number.isFinite(v.rx)||!v.clipMap||!coreNativeActions.every(k=>typeof v.clipMap[k]==='string'&&v.clipMap[k].trim()))return null;
 const names=coreNativeActions.map(k=>v.clipMap[k]);if(new Set(names).size!==names.length)return null;
 return {url:new URL('../'+v.file,import.meta.url).href,rx:v.rx,kind:shiny?'shiny':'regular',nativeRequired:true,clipMap:v.clipMap};
}
