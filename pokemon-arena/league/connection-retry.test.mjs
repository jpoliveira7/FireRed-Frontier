import test from 'node:test';
import assert from 'node:assert/strict';
import {connectWithRetry,isTransientConnectionError} from './connection-retry.mjs';
function fixture(codes){let opened=0,closed=0;const delays=[];return {open:()=>{const code=codes[opened++];return {async connect(){if(code)throw Object.assign(Error('test'),{code})},async end(){closed++}}},sleep:async n=>delays.push(n),stats:()=>({opened,closed,delays})}}
test('recovers transient startup failures with bounded delay',async()=>{const f=fixture(['ECONNRESET','57P03',null]);await connectWithRetry(f.open,{sleep:f.sleep});assert.deepEqual(f.stats(),{opened:3,closed:2,delays:[350,1000]})});
test('stops after three failed attempts',async()=>{const f=fixture(['ETIMEDOUT','ETIMEDOUT','ETIMEDOUT']);await assert.rejects(connectWithRetry(f.open,{sleep:f.sleep}),{code:'ETIMEDOUT'});assert.deepEqual(f.stats(),{opened:3,closed:3,delays:[350,1000]})});
test('authentication and certificate failures are not retried',async()=>{for(const code of ['28P01','42501','CERT_HAS_EXPIRED','ERR_TLS_CERT_ALTNAME_INVALID']){const f=fixture([code]);await assert.rejects(connectWithRetry(f.open,{sleep:f.sleep}),{code});assert.deepEqual(f.stats(),{opened:1,closed:1,delays:[]})}});
test('unknown errors are not retried',()=>{assert.equal(isTransientConnectionError(Error('unknown')),false);assert.equal(isTransientConnectionError(Error('timeout expired')),true)});
