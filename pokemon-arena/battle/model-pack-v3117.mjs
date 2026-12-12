// Model-only ZIP installer. Original binary assets stay on this device.
import {specs,compact352,inspectFinal,saveFinalPack} from './final-models-v323.mjs?v=463000';
const modelList=ids=>ids.map(id=>[id,'final-models-v323',specs[id].name,specs[id].size]);
const hoennModels=modelList([382,383]);
const finalModels=modelList([887,937,936]),newModels=modelList([384,1000]),extraModels=modelList([52,478]),fourModels=modelList([94,93,82,58]),nextFour=modelList([195,151,123,100]),newThree=modelList([418,454,479]);
const nineModels=modelList([59,196,999,1006,57,80,959,157,197]);
const sixModels=modelList([744,706,701,658,745,10152]);
const expansion353A=modelList([331,296,194]),expansion353B=modelList([335,447,637]),expansion353C=modelList([242,156,333]);
const expansion352A=modelList([215,214,149,200]),expansion352B=modelList([88,203,128]);
const models=Object.freeze([[4,"charmander-native-v315","Charmander",6779452],[25,"pikachu-stadium-v311","Pikachu",2203632],[6,"charizard-native-v313","Charizard",10051792],[150,"mewtwo-native-v314","Mewtwo",12545028],[183,"marill-native-v317","Marill",8733316],[133,"eevee-native-v318","Eevee",9219588],[147,"dratini-native-v319","Dratini",4720464],[132,"ditto-native-v3110","Ditto",4378304],[246,"larvitar-native-v3113","Larvitar",5208636],[417,"pachirisu-native-v3114","Pachirisu",8658620],[248,"tyranitar-native-v3115","Tyranitar",6534444]]),dec=new TextDecoder('utf-8',{fatal:true});
const fail=()=>new Error('Pacote de modelos inválido ou incompleto.');
const read=(file,a,b)=>file.slice(a,b).arrayBuffer();
const u16=(v,i)=>v.getUint16(i,true),u32=(v,i)=>v.getUint32(i,true);
export async function inspectPack(file){
 if(!file||file.size<22||file.size>96*1024*1024)throw fail();
 const e=new DataView(await read(file,file.size-22,file.size)),end=file.size-22;
 if(u32(e,0)!==0x06054b50||u16(e,4)||u16(e,6)||u16(e,8)!==u16(e,10)||![2,3,4,5,7,10,12].includes(u16(e,10))||u16(e,20))throw fail();
 const count=u16(e,10);let chosen=count===10?nineModels:count===7?sixModels:count===5?fourModels:count===3?newModels:count===4?finalModels:count===2?[[448,'lucario-native-v3118','Lucario',10427584]]:models;
 const size=u32(e,12),start=u32(e,16);if(start+size!==end||size>65536)throw fail();
 const dir=new DataView(await read(file,start,end)),entries=new Map(),ranges=[];
 const expected=new Map(chosen.map(([id,,,size])=>[id+'.glb',size]));expected.set('manifest.json',null);if(count===4)for(const [id,,,size] of [...expansion353A,...expansion353B,...expansion353C])expected.set(id+'.glb',size);if(count===5)for(const [id,,,size] of expansion352A)expected.set(id+'.glb',size);if(count===4)for(const [id,,,size] of expansion352B)expected.set(id+'.glb',size);if(count===4)for(const [id,,,size] of newThree)expected.set(id+'.glb',size);if(count===5)for(const [id,,,size] of nextFour)expected.set(id+'.glb',size);if(count===2)expected.set('778.glb',13025760);if(count===3)for(const [id,,,size] of [...extraModels,...hoennModels])expected.set(id+'.glb',size);
 let p=0;for(let i=0;i<count;i++){
  if(p+46>size||u32(dir,p)!==0x02014b50)throw fail();
  const flag=u16(dir,p+8),method=u16(dir,p+10),len=u16(dir,p+28),extra=u16(dir,p+30),comment=u16(dir,p+32),bytes=u32(dir,p+24),off=u32(dir,p+42),next=p+46+len+extra+comment;
  if(next>size||flag&~0x800||method!==0||u32(dir,p+20)!==bytes||u16(dir,p+34)||off+30>start)throw fail();
  const name=dec.decode(new Uint8Array(dir.buffer,p+46,len));if(!expected.has(name)||entries.has(name)||(name==='manifest.json'?bytes>4096||bytes<2:bytes!==expected.get(name)&&bytes!==compact352[Number(name.slice(0,-4))]?.size))throw fail();
  const h=new DataView(await read(file,off,off+30));if(u32(h,0)!==0x04034b50||u16(h,6)!==flag||u16(h,8)!==method||u32(h,14)!==u32(dir,p+16)||u32(h,18)!==bytes||u32(h,22)!==bytes||u16(h,26)!==len)throw fail();
  const a=off+30+len+u16(h,28),b=a+bytes;if(b>start||dec.decode(await read(file,off+30,off+30+len))!==name)throw fail();
  entries.set(name,{a,b});ranges.push([off,b]);p=next;
 }
 ranges.sort((a,b)=>a[0]-b[0]);if(p!==size||ranges[0][0]!==0||ranges.at(-1)[1]!==start||ranges.some((r,i)=>i>0&&ranges[i-1][1]!==r[0]))throw fail();
 if(count===4&&entries.has('331.glb'))chosen=expansion353A;else if(count===4&&entries.has('335.glb'))chosen=expansion353B;else if(count===4&&entries.has('242.glb'))chosen=expansion353C;else if(count===5&&entries.has('215.glb'))chosen=expansion352A;else if(count===4&&entries.has('88.glb'))chosen=expansion352B;else if(count===4&&entries.has('418.glb'))chosen=newThree;if(count===5&&entries.has('195.glb'))chosen=nextFour;if(count===3&&entries.has('382.glb'))chosen=hoennModels;else if(count===3&&entries.has('52.glb'))chosen=extraModels;if(count===2&&entries.has('778.glb'))chosen=[[778,'mimikyu-native-v3120','Mimikyu',13025760]];if(!entries.has('manifest.json')||chosen.some(([id])=>!entries.has(id+'.glb')))throw fail();
 const m=entries.get('manifest.json'),manifest=JSON.parse(dec.decode(await read(file,m.a,m.b)));
 if(manifest.app!=='pokemon-arena'||manifest.format!==2||manifest.kind!=='model-pack'||manifest.version!==(chosen===hoennModels?'46.3.0':chosen===expansion353A?'35.3.0':chosen===expansion353B?'35.3.1':chosen===expansion353C?'35.3.2':chosen===expansion352A?'35.2.0':chosen===expansion352B?'35.2.1':count===10?'32.10.0':count===7?'32.9.0':count===5?(entries.has('195.glb')?'32.7.0':'32.6.0'):count===3?(entries.has('52.glb')?'32.5.0':'32.4.0'):count===4?(entries.has('418.glb')?'32.8.0':'32.3.0'):entries.has('778.glb')?'31.20.0':count===2?'31.18.0':'31.17.0')||Object.keys(manifest.files||{}).length!==chosen.length)throw fail();
 return {entries,manifest,chosen};
}
export async function installModelPack(file,progress=()=>{}){
 if(!file||file.size<22||file.size>96*1024*1024)throw fail();
 progress('A ler o ZIP completo…');
 const raw=await file.arrayBuffer();if(raw.byteLength!==file.size)throw fail();
 // Work from an in-memory buffer: avoid repeated native iOS file slices.
 const source={size:raw.byteLength,slice:(a,b)=>({arrayBuffer:async()=>raw.slice(a,b)})};
 const {entries,manifest,chosen}=await inspectPack(source);
 if([2,3,4,6,9].includes(chosen.length)&&chosen[0][1]==='final-models-v323'){const items=[];for(const [id,,name] of chosen){const e=entries.get(id+'.glb');progress('A validar '+name+'…');const b=raw.slice(e.a,e.b);const verified=await inspectFinal(id,b);if(manifest.files[id+'.glb']!==verified.sha)throw Error('Manifesto incompatível: '+name);items.push([id,b]);}progress('A guardar os modelos…');await saveFinalPack(items);return {installed:items.length,skipped:[]};}
 const jobs=[],skipped=[];
 for(const [id,path,name] of chosen){
  const module=await import('./'+path+'.mjs?v=31200'),entry=entries.get(id+'.glb'),expected=module[name.toUpperCase()+'_SHA'];
  if(!expected||manifest.files[id+'.glb']!==expected)throw fail();
  progress('A validar '+name+'…');
  const bytes=raw.slice(entry.a,entry.b);
  try{await module['inspect'+name](bytes);}catch(e){
   // The supplied Ditto is known to be truncated; do not install or pad it.
   // Confirm exact original hash before allowing the remaining models.
   const header=new DataView(bytes);
   if(id===132&&bytes.byteLength===4378304&&header.getUint32(8,true)===4409760){
    const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
    if(sha===expected){skipped.push({name,reason:'GLB original incompleto (faltam 31 456 bytes)'});continue;}
   }
   throw Error(name+' · validação: '+(e.message||e));
  }jobs.push({module,name,entry});
 }
 for(const [i,{module,name,entry}] of jobs.entries()){
  progress('A instalar '+name+' ('+(i+1)+'/'+jobs.length+')…');
  try{await module['save'+name]({arrayBuffer:async()=>raw.slice(entry.a,entry.b)});}catch(e){throw Error(name+' · instalação: '+(e.message||e));}
 }
 return {installed:jobs.length,skipped};
}
