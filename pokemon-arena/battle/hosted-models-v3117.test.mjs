import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {hostedModelURL,hasHostedModel,loadHostedModel} from './hosted-models-v3117.mjs';
import {inspectCharmander} from './charmander-native-v315.mjs';
import {inspectCharizard} from './charizard-native-v313.mjs';
import {inspectPikachu} from './pikachu-stadium-v311.mjs';
import {inspectEevee} from './eevee-native-v318.mjs';
import {inspectDratini} from './dratini-native-v319.mjs';
import {inspectMewtwo} from './mewtwo-native-v314.mjs';
import {inspectMarill} from './marill-native-v317.mjs';
import {inspectLarvitar} from './larvitar-native-v3113.mjs';
import {inspectTyranitar} from './tyranitar-native-v3115.mjs';
import {inspectPachirisu} from './pachirisu-native-v3114.mjs';
const cases=[[4,inspectCharmander],[6,inspectCharizard],[25,inspectPikachu],[133,inspectEevee],[147,inspectDratini],[150,inspectMewtwo],[183,inspectMarill],[246,inspectLarvitar],[248,inspectTyranitar],[417,inspectPachirisu]];
assert.equal(hostedModelURL(132),null);
for(const [id,inspect] of cases){const url=hostedModelURL(id);const bytes=await readFile(url);const buffer=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);await inspect(buffer);const fetcher=async (u,o)=>{assert.equal(u.href,url.href);return new Response(o.method==='HEAD'?null:buffer,{headers:{'content-type':'model/gltf-binary','content-length':String(bytes.byteLength)}})};assert.equal(await hasHostedModel(id,fetcher),true);assert.ok(await loadHostedModel(id,inspect,fetcher));assert.equal(await hasHostedModel(id,async()=>new Response('not found',{status:404})),false);assert.equal(await loadHostedModel(id,inspect,async()=>new Response('<html>',{headers:{'content-type':'text/html'}})),null);console.log('Verified hosted original '+id);}
