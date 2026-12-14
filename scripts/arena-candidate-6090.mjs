// Prepare a candidate in an isolated checkout. This does not deploy or push anything.
import {readFileSync,writeFileSync,readdirSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root=fileURLToPath(new URL('../pokemon-arena/',import.meta.url));
const version='60.9.0',revision='609000';
const read=p=>readFileSync(join(root,p),'utf8'),write=(p,s)=>writeFileSync(join(root,p),s);
const hash=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const entries=s=>{const m=s.match(/const FILES=(\[[^\n]*\]);/);if(!m)throw Error('Offline manifest missing');return JSON.parse(m[1]);};
const original=JSON.parse(read('version.json'));
if(!['60.7.2',version].includes(original.version))throw Error('Unexpected base '+original.version);
if(process.argv[2]!=='--write'&&process.argv[2]!=='--check')throw Error('Use --write in disposable checkout or --check after preparing');
const generate=()=>{
 const old=entries(read('offline-v593.mjs')),paths=new Set(old.map(x=>x[0]));
 for(const file of readdirSync(join(root,'battle'))){
  if(/\.(?:mjs|js|css|html)$/.test(file)&&!/\.test\.|(?:^|-)audit-/.test(file)&&statSync(join(root,'battle',file)).isFile())paths.add('battle/'+file);
 }
 return [...paths].sort().map(p=>{const b=readFileSync(join(root,p));if(!b.length)throw Error('Empty asset '+p);return [p,b.length,hash(b)]});
};
if(process.argv[2]==='--write'){
 let game=read('game.html');
 game=game.replace(/u\.searchParams\.set\('v','(?:607002|609000)'\)/g,"u.searchParams.set('v','"+revision+"')");
 if(!game.includes("u.searchParams.set('v','"+revision+"')"))throw Error('Missing battle entry version');
 write('game.html',game);
 let engine=read('battle/engine-v201.mjs').replace(/version:'(?:60\.7\.2|60\.9\.0)'/g,"version:'"+version+"'");
 write('battle/engine-v201.mjs',engine);
 let sw=read('sw.js').replace("/^\\d{6}$/.test(rev||'')&&Number(rev)>607002","/^\\d{6}[a-z]*$/.test(rev||'')&&Number(rev.slice(0,6))>"+revision);
 if(!sw.includes('Number(rev.slice(0,6))>'+revision))throw Error('Missing revision guard');
 write('sw.js',sw);
 let offline=read('offline-v593.mjs').replaceAll('60.7.2',version);
 offline=offline.replace(/const FILES=\[[^\n]*\];/,'const FILES='+JSON.stringify(generate())+';');
 write('offline-v593.mjs',offline);
 execFileSync(process.execPath,[new URL('./arena-release.mjs',import.meta.url).pathname,'--write',version],{stdio:'inherit'});
}
const m=JSON.parse(read('version.json')),offline=read('offline-v593.mjs'),actual=entries(offline),expected=generate();
if(m.version!==version||m.gameVersion!==version||!offline.includes("REL='"+version+"'")||!read('sw.js').includes('Number(rev.slice(0,6))>'+revision))throw Error('Candidate version mismatch');
if(JSON.stringify(actual)!==JSON.stringify(expected))throw Error('Offline asset hash/coverage mismatch');
const paths=new Set(actual.map(x=>x[0]));
for(const f of ['impact-v6084','surface-v6085','scenery-v6085','landmarks-v6085','signature-v6086','secondary-v6086','native-selection-v6086','lighting-v6087','depth-v6087','reflections-v6087']){
 if(!paths.has('battle/'+f+'.mjs'))throw Error('Offline module missing: '+f);
}
if(!read('battle/index.html').includes('engine-v201.mjs?v='+revision)||!read('battle/engine-v201.mjs').includes('renderer-v37.mjs?v='+revision))throw Error('Battle module revision mismatch');
execFileSync(process.execPath,[new URL('./arena-release.mjs',import.meta.url).pathname],{stdio:'inherit'});
console.log('Candidate '+version+': '+actual.length+' verified local offline assets, '+actual.reduce((n,a)=>n+a[1],0)+' bytes; no deployment.');
