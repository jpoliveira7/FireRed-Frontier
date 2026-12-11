import assert from 'node:assert/strict';
import {createFrameGate} from './frame-gate-v324.mjs';
let id=0,visible=true,drawn=[],queue=new Map();
const gate=createFrameGate(f=>{queue.set(++id,f);return id},n=>queue.delete(n),()=>visible,t=>{drawn.push(t);gate.request()});
function flush(t){const [n,f]=queue.entries().next().value;queue.delete(n);f(t)}
gate.request();gate.request();assert.equal(queue.size,1);
flush(16);assert.deepEqual(drawn,[16]);assert.equal(queue.size,1);
visible=false;gate.cancel();assert.equal(queue.size,0);gate.request();assert.equal(queue.size,0);
visible=true;gate.request();gate.request();assert.equal(queue.size,1);
flush(10000);assert.deepEqual(drawn,[16,10000]);assert.equal(queue.size,1);
visible=false;flush(10016);assert.deepEqual(drawn,[16,10000]);assert.equal(queue.size,0);
gate.cancel();visible=true;gate.request();assert.equal(queue.size,1);gate.cancel();assert.equal(queue.size,0);
console.log('Frame gate checks passed');
