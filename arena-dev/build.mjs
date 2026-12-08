import {readFileSync,writeFileSync} from 'node:fs';
const path=new URL('../pokemon-arena/game.html',import.meta.url);
let html=readFileSync(path,'utf8'),next=html;
for(const name of ['foundation','combat','animation','world','journey','ultimate','story','adventure','universe']){
 const source=readFileSync(new URL('./src/'+name+'.js',import.meta.url),'utf8').trim();
 const start='/* '+name.toUpperCase()+' MODULE START */',end='/* '+name.toUpperCase()+' MODULE END */';
 const a=next.indexOf(start),b=next.indexOf(end,a);
 if(a<0||b<0)throw Error('Missing '+name+' module');
 next=next.slice(0,a)+start+'\n'+source+'\n'+next.slice(b);
}
if(process.argv.includes('--check')){if(next!==html)throw Error('Standalone HTML out of sync');console.log('Bundle synchronized')}else{writeFileSync(path,next);console.log('Standalone HTML updated')}
