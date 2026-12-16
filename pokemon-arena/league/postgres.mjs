import {readFileSync} from 'node:fs';
import pg from 'pg';
import {connectWithRetry} from './connection-retry.mjs';
const {Client,types}=pg;
types.setTypeParser(20,v=>{const n=Number(v);if(!Number.isSafeInteger(n))throw Error('Integer exceeds safe range');return n});
export function translate(sql){let text=sql.trim();if(text==='BEGIN IMMEDIATE')return 'BEGIN';const ignore=/^INSERT OR IGNORE INTO /i.test(text);if(ignore)text=text.replace(/^INSERT OR IGNORE INTO /i,'INSERT INTO ')+' ON CONFLICT DO NOTHING';text=text.replace(/\bWHERE name=\?/g,'WHERE lower(name)=lower(?)');if(/^INSERT INTO users\(name,salt,hash\)/i.test(text))text+=' RETURNING id';text=text.replace('SET tickets=tickets+excluded.tickets','SET tickets=league_wallet.tickets+excluded.tickets');let n=0;return text.replace(/\?/g,()=>'$'+(++n))}
export async function connectDatabase(onStandby){if(!process.env.DATABASE_URL)throw Error('DATABASE_URL is required');const url=new URL(process.env.DATABASE_URL);if(!['postgres:','postgresql:'].includes(url.protocol))throw Error('Invalid database URL');const local=process.env.NODE_ENV==='test'&&['127.0.0.1','localhost'].includes(url.hostname);for(const k of ['sslmode','sslcert','sslkey','sslrootcert'])url.searchParams.delete(k);const open=()=>new Client({connectionString:url.href,ssl:local?false:{rejectUnauthorized:true,...(url.hostname.endsWith('.pooler.supabase.com')?{ca:readFileSync(new URL('./supabase-ca.pem',import.meta.url),'utf8')}:{})},connectionTimeoutMillis:10000,query_timeout:10000,statement_timeout:8000,application_name:'arena-league'});let client;const retryOptions={onRetry:attempt=>console.warn('Database startup retry',attempt)};
try{client=await connectWithRetry(open,retryOptions)}catch(error){
 if(!/^aws-1-eu-central-1\.pooler\.supabase\.com$/.test(url.hostname)||!(/tenant.*not found|ENOTFOUND/i.test(error.message)||error.code==='XX000'))throw error;
 url.hostname='aws-0-eu-central-1.pooler.supabase.com';
 client=await connectWithRetry(open,retryOptions)
}
client.on('error',()=>{console.error('Database connection lost; stopping');process.exit(1)});try{await client.query('SET search_path TO arena_league,pg_catalog');await client.query('SELECT 1 FROM users LIMIT 1');
const deadline=Date.now()+180000;
while(!(await client.query('SELECT pg_try_advisory_lock(437159381) AS acquired')).rows[0].acquired){
 if(!onStandby||Date.now()>deadline)throw Error('Another League server owns the database');
 onStandby();
 await new Promise(resolve=>setTimeout(resolve,750))
}}catch(e){await client.end();throw e}const db={version:0,authVersion:0,async exec(sql){return client.query(translate(sql))},prepare(sql){const text=translate(sql);async function query(args){const r=await client.query(text,args);if(/^(INSERT|UPDATE|DELETE)\b/i.test(text)){db.version++;if(/\bsessions\b/i.test(text))db.authVersion++}return r}return {async get(...args){return (await query(args)).rows[0]},async all(...args){return (await query(args)).rows},async run(...args){const r=await query(args);return {changes:r.rowCount,lastInsertRowid:r.rows[0]?.id}}}},async close(){await client.end()}};return db}
