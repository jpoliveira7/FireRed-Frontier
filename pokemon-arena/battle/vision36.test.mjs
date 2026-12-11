import assert from 'node:assert/strict';
import {track36,aim36,adapt36} from './vision36.mjs';
const m={},p={x:0,z:0,tx:100,tz:200};track36(m,p,.01,false);
p.x=.4;track36(m,p,.21,false);
const a={aim:.2};aim36(p,a,m.eye36);
assert.ok(a.x>p.x&&a.x<p.x+.61);assert.equal(a.z,0);
p.x=9;track36(m,p,.22,true);aim36(p,a,m.eye36);
assert.equal(a.x,p.x);assert.equal(a.z,p.z);
const b={label:'Normal',meleeChance:.4};assert.notEqual(adapt36(b,m,.02,p),b);assert.equal(b.meleeChance,.4);
