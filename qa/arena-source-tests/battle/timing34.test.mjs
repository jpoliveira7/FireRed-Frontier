import {precise34,step34} from './timing34.mjs'
import {canQueue} from './rules-v31.mjs'
import {cardState} from './cards-v35.mjs'
import assert from 'node:assert/strict'
let p={x:0,z:0},a={phase:'strike',kind:'melee',launch:.4,t:.28}
assert(precise34(a,p,{x:0,z:1.4}))
assert(!precise34(a,p,{x:0,z:4}))
assert(!precise34({...a,t:.1},p,p))
assert(!precise34({...a,hit:true},p,p))
for(const [x,z,vx,expected] of [[2,0,-10,true],[4,0,-10,false],[2,1,-10,false],[2,0,10,false],[2,0,0,false]])assert.equal(precise34({phase:'strike',projectile:{x,z,vx,vz:0,life:1}},p,p),expected)
assert(step34({x:3.2,z:0},1,0,1)[0]<2)
let active={id:1,hit:false},queue=[2],base={playing:true,energy:60,reserved:20,active,queue,canQueue:canQueue(active,queue,0),index:3,card:{cost:24}}
assert(!cardState(base).disabled)
assert(cardState({...base,energy:40}).disabled)
assert(cardState({...base,index:2}).disabled)
assert.equal(cardState({...base,queue:[2,3]}).reason,'FILA 2')
assert(!canQueue(active,[1,2],0))
assert(!canQueue(active,[2],2))
console.log('16 OK')
