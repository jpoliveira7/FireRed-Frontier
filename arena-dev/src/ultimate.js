const ArenaUltimate=(()=>{
const volume=(v,f=70)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(100,Math.round(v))):f;
const tones={Fogo:[180,.16,'sawtooth'],Água:[320,.18,'sine'],Elétrico:[890,.12,'square'],Planta:[430,.12,'triangle'],Psíquico:[560,.19,'sine'],Fantasma:[115,.22,'sine'],Pedra:[90,.13,'triangle'],Terra:[75,.15,'triangle'],Gelo:[1200,.14,'sine'],Dragão:[145,.20,'sawtooth'],Veneno:[220,.18,'triangle'],Voador:[760,.11,'sine'],Lutador:[125,.08,'triangle'],Inseto:[620,.10,'triangle'],Normal:[230,.09,'triangle'],Sombrio:[105,.18,'triangle']};
function sound(type){return tones[type]||tones.Normal}
function assetList(data,url){return [...new Set(data.flatMap(d=>[url(d.id,false),...(d.mega?[url(d.mega,false)]:[])]))]}
function normalize(s){s.fxVolume=volume(s.fxVolume,75);s.musicVolume=volume(s.musicVolume,55);return s}
function imageOK(r){return !!r&&r.ok&&/^image\//i.test(r.headers.get('content-type')||'')}
return {volume,sound,assetList,normalize,imageOK}
})();
