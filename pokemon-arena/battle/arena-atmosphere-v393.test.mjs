import assert from 'node:assert/strict';
import {atmosphere393,lighting393,shadow393,ambientAccent393} from './arena-atmosphere-v393.mjs';
const kinds='forest cave volcano lake beach ruins city snow swamp dojo lab desert castle sky power garden'.split(' ');
const keys=new Set();
for(const kind of kinds){
 const p=atmosphere393(kind);assert(p.far>p.near&&p.gain>0&&p.frequency>0);keys.add(JSON.stringify(p));
 const normal=lighting393(p,0,{}),ultimate=lighting393(p,0,{active:{kind:'super',t:1,dur:2}});
 assert(normal.key>ultimate.key&&normal.fill>=ultimate.fill&&normal.rim<ultimate.rim);
 const sound=ambientAccent393(p.sound);if(sound)assert(sound.f>0&&sound.end>0&&sound.v<=.04);
}
assert.equal(keys.size,16);
assert(shadow393(1,true).opacity<shadow393(0,true).opacity);
assert(shadow393(0,false).opacity<shadow393(0,true).opacity);
assert(shadow393(1,false).depth>shadow393(0,false).depth);
