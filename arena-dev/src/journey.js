const ArenaJourney=(()=>{
const int=(v,d=0,max=999999)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):d;
function normalize(s){let owned=new Set(s.owned);s.party=[...new Set((Array.isArray(s.party)?s.party:s.owned.slice(0,6)).filter(id=>owned.has(id)))].slice(0,6);if(!s.party.length)s.party=[s.owned[0]];s.balls=int(s.balls,10,999);if(!s.daily||typeof s.daily!=='object'||Array.isArray(s.daily))s.daily={};return s}
function day(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function daily(s,date=day()){let p=s.daily||{};if(!/^\d{4}-\d{2}-\d{2}$/.test(p.date||'')||date>p.date)p={date,wins:0,captures:0,training:0};for(let k of ['wins','captures','training'])p[k]=int(p[k]);s.daily=p;return p}
function addParty(s,id){normalize(s);if(!s.owned.includes(id)||s.party.includes(id)||s.party.length>=6)return false;s.party.push(id);return true}
function removeParty(s,id){normalize(s);if(s.party.length<=1||!s.party.includes(id))return false;s.party=s.party.filter(x=>x!==id);return true}
function buy(s,n){if(![1,5,10].includes(n)||s.credits<n*20||s.balls+n>999)return false;s.credits-=n*20;s.balls+=n;return true}
function chance(hp,status,rank){return Math.max(.10,Math.min(.92,.24+(1-Math.max(0,Math.min(1,hp)))*.54+(status?.15:0)-rank*.075))}
function capture(s,id,hp,status,rank,rng){if(s.balls<1||s.owned.includes(id)||rank>=3||hp<=0||hp>.35)return 'unavailable';s.balls--;if(rng>=chance(hp,status,rank))return 'escaped';s.owned.push(id);if(s.party.length<6)s.party.push(id);s.captures=(s.captures||0)+1;daily(s).captures++;return 'caught'}
function reward(mode,first,win){if(!win)return {credits:5,xp:20};if(mode==='gym')return {credits:first?240:65,xp:first?230:110};if(mode==='liga')return {credits:first?320:100,xp:first?300:150};if(mode==='route')return {credits:first?180:60,xp:first?160:95};if(mode==='wild')return {credits:40,xp:90};return {credits:mode==='survival'?260:100,xp:110}}
return {normalize,day,daily,addParty,removeParty,buy,chance,capture,reward}
})();
