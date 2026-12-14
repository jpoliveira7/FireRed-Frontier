import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {competitiveProfile} from '../pokemon-arena/battle/difficulty-v36.mjs';
import {projectileClash69,repeatedAttack69} from '../pokemon-arena/battle/rules-v31.mjs';
import {advanceOpponent} from '../pokemon-arena/battle/opponent-v36.mjs';
const read=p=>readFileSync(new URL('../pokemon-arena/'+p,import.meta.url),'utf8');
test('single competitive profile; no player-facing difficulty controls',()=>{assert.equal(competitiveProfile().label,'Desafio');assert.ok(competitiveProfile().pressure>=.5);assert.doesNotMatch(read('game.html'),/row\('difficulty'/);assert.doesNotMatch(read('battle/index.html'),/id="difficulty"/);assert.match(read('battle/engine-v201.mjs'),/let profile=competitiveProfile\(\)/);});
test('opposing projectiles collide continuously; parallel and super shots do not',()=>{const a={x:0,z:0,vx:12,vz:0,life:1,kind:'shot'},b={x:.4,z:0,vx:-12,vz:0,life:1};assert.equal(projectileClash69(a,b,1/60),true);assert.equal(projectileClash69(a,{...b,z:2},1/60),false);assert.equal(projectileClash69(a,{...b,vx:12},1/60),false);assert.equal(projectileClash69({...a,kind:'super'},b,1/60),false);});
test('heavy attacks break late guards, not perfect guards',()=>{const player={x:0,z:1},enemy={x:0,z:0};const run=guard=>advanceOpponent({player,enemy,enemyAttack:{kind:'power',phase:'strike',t:.1,hit:false,launch:0,projectile:{x:0,z:1,vx:0,vz:1,life:1}},nextEnemy:9,elapsed:1,eHP:100,pHP:100,active:null,charge:false,dodge:0,guard,superCharge:0,hitStop:0,fx:[],enemyStun:0,playerStun:0,counterReady:0,profile:competitiveProfile()},1/60,{notice(){},cue(){},beep(){},damage(){}});assert.ok(run(.2).pHP<100);assert.equal(run(.2).guard,0);assert.equal(run(.9).pHP,100);assert.equal(run(.9).counterReady,1.8);});

test('fatigue penalizes repeated attacks, is bounded and resets on variation',()=>{const f={};assert.equal(repeatedAttack69(f,-1,0),0);assert.equal(repeatedAttack69(f,-1,1),0);assert.equal(repeatedAttack69(f,-1,2),.12);assert.ok(repeatedAttack69(f,-1,3)>.12);assert.equal(repeatedAttack69(f,0,4),0);assert.equal(repeatedAttack69(f,0,12),0);});
