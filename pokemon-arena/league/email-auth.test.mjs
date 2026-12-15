import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeEmail,validCode,createCode,digestCode,challengeExpiry,emailConfigured,sendChallenge} from './email-auth.mjs';
test('normalizes valid email and rejects malformed inputs',()=>{
 assert.equal(normalizeEmail(' Player@Example.COM '),'player@example.com');
 for(const e of [null,'a','a@b','a@b..com','.a@b.com','a..b@c.com','a@-b.com','a\n@b.com'])assert.equal(normalizeEmail(e),null);
});
test('challenge codes are high-entropy, hashed and expire in 15 minutes',()=>{
 const c=createCode();assert.ok(validCode(c));assert.notEqual(c,createCode());assert.notEqual(c,digestCode(c));assert.equal(digestCode(c).length,64);assert.equal(challengeExpiry(100),900100);
});
test('email delivery fails closed without explicit provider configuration',async()=>{
 assert.equal(emailConfigured({}),false);
 await assert.rejects(sendChallenge('a@b.com',createCode(),'register',{},()=>{throw Error('should not call network')}),/Email unavailable/);
});
test('delivery uses provider only and never returns confirmation code',async()=>{
 const code=createCode();let call;
 const result=await sendChallenge('a@b.com',code,'reset',{ARENA_EMAIL_ENABLED:'1',RESEND_API_KEY:'fake',ARENA_EMAIL_FROM:'test@example.com'},async(url,opts)=>{call={url,opts};return {ok:true}});
 assert.equal(result,undefined);assert.equal(call.url,'https://api.resend.com/emails');assert.deepEqual(JSON.parse(call.opts.body).to,['a@b.com']);assert.ok(JSON.parse(call.opts.body).text.includes(code));
 await assert.rejects(sendChallenge('a@b.com',code,'reset',{ARENA_EMAIL_ENABLED:'1',RESEND_API_KEY:'fake',ARENA_EMAIL_FROM:'test@example.com'},async()=>({ok:false})),/Email delivery failed/);
});
