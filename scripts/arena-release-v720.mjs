import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const base='pokemon-arena/',p=base+'offline-v593.mjs';
const m=JSON.parse(fs.readFileSync(base+'version.json','utf8'));m.edition='Definitive Battle Experience';fs.writeFileSync(base+'version.json',JSON.stringify(m,null,2)+'\n');
execFileSync(process.execPath,['scripts/arena-release.mjs','--write','72.0.0'],{stdio:'inherit'});
let s=fs.readFileSync(p,'utf8').replace(/REL='[^']+'/,"REL='72.0.0'");
s=s.replace(/const FILES=(\[[^\n]+\]);/,(_,json)=>{
 const files=JSON.parse(json),names=new Set(files.map(x=>x[0]));
 for(const n of fs.readdirSync(base+'battle'))if(/\.(?:mjs|js|html|css)$/.test(n)&&!n.includes('.test.')&&!names.has('battle/'+n)){files.push(['battle/'+n,0,'']);names.add('battle/'+n);}
 return 'const FILES='+JSON.stringify(files.map(([name,size,sha])=>{if(!fs.existsSync(base+name))return [name,size,sha];const b=fs.readFileSync(base+name);return [name,b.length,createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')];}))+';';
});fs.writeFileSync(p,s);
execFileSync(process.execPath,['scripts/arena-release.mjs'],{stdio:'inherit'});
