import assert from 'node:assert/strict';
import {inspectPack,installModelPack} from './model-pack-v3117.mjs';
const sizes={4:6779452,25:2203632,6:10051792,150:12545028,183:8733316,133:9219588,147:4720464,132:4378304,246:5208636,417:8658620,248:6534444};
const enc=new TextEncoder();
function fixture(bad=false){
 const files=Object.fromEntries(Object.keys(sizes).map(id=>[id+'.glb','0'.repeat(64)]));
 const entries=[['manifest.json',enc.encode(JSON.stringify({app:'pokemon-arena',format:2,kind:'model-pack',version:'31.17.0',files}))],...Object.entries(sizes).map(([id,size])=>[id+'.glb',new Uint8Array(size)])];
 const chunks=[],directory=[];let off=0,dirSize=0;
 for(const [name,data] of entries){const n=enc.encode(name),l=new Uint8Array(30+n.length),h=new DataView(l.buffer);h.setUint32(0,0x04034b50,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,n.length,true);l.set(n,30);chunks.push(l,data);
 const d=new Uint8Array(46+n.length),v=new DataView(d.buffer);v.setUint32(0,0x02014b50,true);v.setUint32(20,data.length,true);v.setUint32(24,data.length,true);v.setUint16(28,n.length,true);v.setUint32(42,off,true);d.set(n,46);directory.push(d);off+=l.length+data.length;dirSize+=d.length;}
 const tail=new Uint8Array(22),t=new DataView(tail.buffer);t.setUint32(0,0x06054b50,true);t.setUint16(8,bad?11:12,true);t.setUint16(10,12,true);t.setUint32(12,dirSize,true);t.setUint32(16,off,true);return new Blob([...chunks,...directory,tail]);
}
const pack=fixture();assert.equal((await inspectPack(pack)).entries.size,12);await assert.rejects(installModelPack(pack),/inválido/);await assert.rejects(inspectPack(fixture(true)));await assert.rejects(inspectPack(new Blob(['bad'])));console.log('Model ZIP structure and invalid hash rejection PASS');
