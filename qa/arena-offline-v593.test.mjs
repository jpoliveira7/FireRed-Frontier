import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {validate} from '../pokemon-arena/offline-v593.mjs';
const hash=(a,b)=>createHash(a).update(b).digest('hex');
test('validates GLB length and SHA-256, rejects damaged downloads',async()=>{
 const b=new ArrayBuffer(24),v=new DataView(b);v.setUint32(0,0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,24,true);
 const j={kind:'model',size:24,sha:hash('sha256',Buffer.from(b))};
 assert.equal(await validate(j,b,'model/gltf-binary'),true);
 v.setUint8(23,1);assert.equal(await validate(j,b,'model/gltf-binary'),false);
 v.setUint32(8,99,true);assert.equal(await validate({...j,sha:null},b,'model/gltf-binary'),false);
});
test('checks exact git blob hash for offline local files',async()=>{
 const b=new TextEncoder().encode('test'),sha=hash('sha1',Buffer.concat([Buffer.from('blob 4\0'),Buffer.from(b)]));
 assert.equal(await validate({kind:'local',size:4,sha},b.buffer,'text/javascript'),true);
 b[0]=65;assert.equal(await validate({kind:'local',size:4,sha},b.buffer,'text/javascript'),false);
});
test('rejects HTML substituted for an image or library',async()=>{
 const b=new TextEncoder().encode('<html>error</html>').buffer;
 assert.equal(await validate({kind:'image'},b,'text/html'),false);
 assert.equal(await validate({kind:'dependency'},b,'text/html'),false);
});
