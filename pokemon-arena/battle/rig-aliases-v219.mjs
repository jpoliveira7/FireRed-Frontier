// Import-name adapters for individually inspected GLB skeletons.
const aliases={
  41:{bone015:'waist',bone016:'head',bone001:'larm',bone002:'lforearm',bone003:'lwing1',bone004:'lwing2',bone006:'rarm',bone007:'rforearm',bone008:'rwing1',bone009:'rwing2'},
  81:{imanl:'larm',imanr:'rarm'},
  100:{eyeroot:'head'},
  132:{'root.002':'waist','root.001':'spine1','root.003':'spine2','root.005':'spine3',shoulderl:'lshoulder',shoulderr:'rshoulder',arml:'larm',armr:'rarm','arml.001':'lforearm','armr.001':'rforearm'}
};
export function rigName(id,name){
 let key=name.replace(/^\d+\s*/,'').replace(id===134?/(?:_\d+)+$/:/_\d+$/,'').toLowerCase().replace(/^bip001\s*/,'').replace(/[_\s]/g,'').replace(/^([lr])upperarm$/,'$1arm').replace(/^([lr])calf$/,'$1leg');
 if(id===95){const n=Number(/^bone(\d{3})$/.exec(key)?.[1]);if(n>=2&&n<=12)return 'spine'+(n-1);if(n===13)return 'head'}
 return Object.hasOwn(aliases[id]||{},key)?aliases[id][key]:key;
}
