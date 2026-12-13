const ArenaJourney=(()=>{
const int=(v,d=0,max=999999)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):d;
function normalize(s){let owned=new Set(s.owned);s.party=[...new Set((Array.isArray(s.party)?s.party:s.owned.slice(0,6)).filter(id=>owned.has(id)))].slice(0,6);if(!s.party.length&&s.owned.length)s.party=[s.owned[0]];s.balls=int(s.balls,10,999999999);if(!s.daily||typeof s.daily!=='object'||Array.isArray(s.daily))s.daily={};return s}
function day(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function daily(s,date=day()){let p=s.daily||{};if(!/^\d{4}-\d{2}-\d{2}$/.test(p.date||'')||date>p.date)p={date,wins:0,captures:0,training:0};for(let k of ['wins','captures','training'])p[k]=int(p[k]);s.daily=p;return p}
function addParty(s,id){normalize(s);if(!s.owned.includes(id)||s.party.includes(id)||s.party.length>=6)return false;s.party.push(id);return true}
function removeParty(s,id){normalize(s);if(s.party.length<=1||!s.party.includes(id))return false;s.party=s.party.filter(x=>x!==id);return true}
function buy(s,n){return false;if(![1,5,10].includes(n)||s.credits<n*20||s.balls+n>999)return false;s.credits-=n*20;s.balls+=n;return true}


function reward(mode,first,win){if(!win)return {credits:5,xp:20};if(mode==='gym')return {credits:first?240:65,xp:first?230:110};if(mode==='liga')return {credits:first?320:100,xp:first?300:150};if(mode==='route')return {credits:first?180:60,xp:first?160:95};return {credits:mode==='survival'?260:100,xp:110}}
return {normalize,day,daily,addParty,removeParty,buy,reward}
})();
