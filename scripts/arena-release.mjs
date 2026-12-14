import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const root=new URL('../pokemon-arena/',import.meta.url),file=n=>new URL(n,root),read=n=>readFileSync(file(n),'utf8'),write=(n,s)=>writeFileSync(file(n),s),manifest=JSON.parse(read('version.json'));
const hash=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const valid=v=>/^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(v);
const update=process.argv[2]==='--write';
if(update){const v=process.argv[3]||manifest.version;if(!valid(v))throw Error('Versão inválida');const old=manifest.version,oldGame=manifest.gameVersion||old;let game=read('game.html').replaceAll(oldGame,v).replaceAll(old,v);write('game.html',game);manifest.version=v;manifest.gameVersion=v;manifest.gameBlob=hash(game);write('version.json',JSON.stringify(manifest,null,2)+'\n');for(const n of ['index.html','sw.js'])write(n,read(n).replaceAll(old,v).replace(/gameVersion:'[\d.]+'/g,"gameVersion:'"+v+"'").replace(/(const RELEASE_BLOB=')[a-f0-9]{40}(';)/g,(_,a,b)=>a+manifest.gameBlob+b));}
const game=read('game.html'),index=read('index.html'),sw=read('sw.js'),m=JSON.parse(read('version.json'));
if(m.format!==1||m.app!=='pokemon-arena'||!valid(m.version)||m.game!=='game.html'||hash(game)!==m.gameBlob||!game.includes('<meta name="arena-release" content="'+(m.gameVersion||m.version)+'">')||!index.includes("const BASE='"+m.version+"'")||!sw.includes("const VERSION='"+m.version+"'")||![index,sw].every(s=>s.includes("const RELEASE_BLOB='"+m.gameBlob+"'")))throw Error('Release dessincronizada: executa node scripts/arena-release.mjs --write X.Y.Z');
if(game.includes("gateVideo.src='intro-mobile.mp4")){const video=readFileSync(file('intro-mobile.mp4'));if(video.length<1024||video.toString('ascii',4,8)!=='ftyp'||!video.includes(Buffer.from('avc1')))throw Error('Vídeo móvel MP4/H.264 ausente ou inválido');const poster=readFileSync(file('intro-poster-4730.webp'));if(poster.toString('ascii',0,4)!=='RIFF'||poster.toString('ascii',8,12)!=='WEBP'||poster.length>100000)throw Error('Poster WebP inválido');}
const dir=mkdtempSync(join(tmpdir(),'arena-release-'));try{for(const [name,html] of [['index',index],['game',game],['story',read('story/index.html')]]){let i=0;for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){if(/\bsrc\s*=/.test(match[1])||!match[2].trim())continue;const p=join(dir,name+'-'+i+++(/type=["']module/.test(match[1])?'.mjs':'.js'));writeFileSync(p,match[2]);execFileSync(process.execPath,['--check',p],{stdio:'inherit'})}}execFileSync(process.execPath,['--check',file('sw.js').pathname],{stdio:'inherit'})}finally{rmSync(dir,{recursive:true,force:true})}
for(const n of ['offline-v593.mjs','battle/hosted-models-v592.mjs'])execFileSync(process.execPath,['--check',file(n).pathname],{stdio:'inherit'});
execFileSync(process.execPath,['--test',new URL('../qa/arena-offline-v593.test.mjs',import.meta.url).pathname],{stdio:'inherit'});
execFileSync(process.execPath,['--test',new URL('../qa/arena-attack-v5931.test.mjs',import.meta.url).pathname],{stdio:'inherit'});
execFileSync(process.execPath,['--test',new URL('../qa/arena-story-v700.test.mjs',import.meta.url).pathname],{stdio:'inherit'});
console.log('Release validada:',m.version,m.gameBlob);
