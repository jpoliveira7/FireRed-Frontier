import {nativeModelCandidate} from './native-models-v310.mjs';
const base='https://raw.githubusercontent.com/huanghdm88/pokemon-3d-models/main/',upstream='https://raw.githubusercontent.com/Pokemon-3D-api/assets/main/models/opt/';
export function modelCandidates(c,shiny=false){const regular=[{url:c.url||base+c.path,rx:c.rx||0,kind:'regular'},{url:upstream+'regular/'+c.id+'.glb',rx:0,kind:'regular'}];const all=shiny?[{url:upstream+'shiny/'+c.id+'.glb',rx:0,kind:'shiny'},...regular.map(x=>({...x,kind:'shiny-proxy'}))]:regular;const approved=nativeModelCandidate(c.id,shiny);if(approved)all.unshift(approved);return all.filter((x,i)=>all.findIndex(y=>y.url===x.url)===i);}
export const presentationLabel=kind=>kind==='shiny-proxy'?'SHINY · modelo 3D normal temporário':'';
