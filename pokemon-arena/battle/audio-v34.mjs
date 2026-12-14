import {atmosphere393,ambientAccent393} from './arena-atmosphere-v393.mjs?v=600000';
// Small Web Audio mixer. All effects are original synthesized sounds; external cries are optional.
const ids=[25,16,4,1,7,19],clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const voices={25:[780,1180,920],16:[1560,2180,1400],4:[250,430,190],1:[340,520,280],7:[470,680,360],19:[820,510,690]};
export function soundRecipe(event,{type='normal',kind='shot',id=25,species=0,signature='',counter=false,blocked=false,name=''}={}){
 const fx=(f,end,d,v,w='sine',delay=0)=>({f,end,d,v,w,delay}),noise=(f,end,d,v,delay=0)=>({f,end,d,v,w:'noise',delay});
 if(event==='cry'){const v=voices[id]||voices[25];return v.map((f,i)=>fx(f,f*.76,.14,.065,'triangle',i*.095));}
 if(event==='prepare'&&kind==='super'&&signature){const base=180+(species%11)*13;return [fx(base*.55,base*2.4,.42,.05,'triangle'),fx(base,base*3,.32,.035,'sine',.16),noise(460,1500,.32,.028,.1)]}
 if(event==='prepare')return [fx(kind==='super'?105:180,kind==='super'?780:490,kind==='super'?.58:.27,.042,'triangle'),noise(420,1900,.24,.055)];
 if(event==='launch'){if(type==='electric')return kind==='super'?[noise(4800,550,.36,.19),fx(750,100,.32,.11,'sawtooth'),noise(1300,3600,.18,.07,.07)]:kind==='bolt'?[noise(4800,1100,.22,.14),fx(910,170,.24,.085,'sawtooth')]:[fx(490,1250,.12,.08,'sine'),fx(980,320,.24,.08,'triangle',.05),noise(3000,800,.18,.07)];
 if(type==='flying')return [noise(1150,4800,.25,.13),noise(3400,700,.23,.09,.08)];
 if(type==='fire')return [noise(380,1400,.37,.15),fx(105,65,.27,.055,'triangle')];
 if(type==='water')return [noise(2800,640,.32,.12),fx(460,155,.17,.065,'sine')];
 if(type==='grass')return [noise(3900,1300,.18,.12),fx(880,620,.13,.04)];
 return [noise(1600,480,.22,.10),fx(290,85,.22,.07,'triangle')];}
 if(event==='impact'){
  if(blocked)return [noise(1320,340,.13,.06),fx(790,480,.19,.046,'sine'),fx(1185,720,.16,.022,'sine',.018)];
  const snap=/mordida|presa|bite|crunch/i.test(name),slice=/garra|corte|lâmina|slash/i.test(name);
  const heavy=kind==='super'||kind==='power',close=kind==='basic'||kind==='rush'||kind==='melee';
  const [freq,end,wave,air]=({electric:[1120,185,'sawtooth',5100],water:[490,168,'sine',1800],fire:[180,53,'triangle',830],grass:[560,130,'triangle',3400],ice:[1640,820,'sine',4400],rock:[138,40,'triangle',610],ground:[112,37,'sine',720],steel:[1260,560,'sine',2900],fighting:[225,56,'triangle',1350],psychic:[430,810,'sine',2200],ghost:[580,133,'sine',1050],dragon:[275,62,'triangle',960],dark:[146,49,'triangle',690],bug:[860,190,'triangle',3600],fairy:[980,1490,'sine',3100],poison:[426,81,'sine',1260],flying:[320,115,'sine',3950]})[type]||[295,75,'triangle',2300];
  const accent=counter?[fx(660,990,.12,.038,'sine'),fx(990,1320,.13,.032,'sine',.052)]:
   snap?[noise(2300,260,.071,.082),fx(245,64,.082,.068,'triangle',.064)]:
   slice?[noise(6400,830,.115,.076),noise(4800,650,.11,.053,.085)]:
   heavy?[fx(148,52,.35,.052,'sine',.09)]:[];
  return [...accent,fx(heavy?87:close?162:130,42,heavy?.33:close?.18:.125,.123,'triangle'),noise(air,160,heavy?.27:.14,.107),fx(freq,end,close?.095:.18,wave==='sawtooth'?.027:.054,wave,.014),...(heavy?[noise(870,93,.33,.079,.065)]:[])]
 }
 if(event==='dodge')return [noise(950,4100,.15,.13),fx(1100,230,.12,.055,'sine',.04)];
 if(event==='guard')return [fx(670,510,.28,.065,'sine'),fx(1340,1020,.22,.035,'sine'),noise(2100,800,.16,.045)];
 if(event==='step')return [noise(700,180,.085,.035)];
 if(event==='charge')return [fx(220,380,.35,.035,'sine'),fx(440,760,.30,.02,'sine')];
 if(event==='ko')return [fx(175,55,.52,.11,'triangle'),noise(550,100,.23,.055)];
 if(event==='win')return [0,7,12,16,19].map((n,i)=>fx(392*2**(n/12),392*2**(n/12)*.998,.33,.06,'triangle',i*.13));
 if(event==='lose')return [0,-2,-5,-9].map((n,i)=>fx(294*2**(n/12),294*2**(n/12)*.98,.32,.05,'triangle',i*.16));
 return [fx(660,470,.10,.045,'sine')];
}
export function createBattleAudio(host=window){
 let atmosphere=atmosphere393('forest'),ambientFilter=null,disposed394=false;
 let ctx=null,master=null,bus=null,ambient=null,windGain=null,noiseBuffer=null,enabled=true,visible=true,playing=false,ready=false,loading=false,generation=0,clock=0,nextBird=3,nextCharge=0,nextStep=0;
 const buffers=new Map(),sources=new Set(),lastCry=new Map();
 function stopVoices(){for(const source of sources)try{source.stop();}catch{}sources.clear();}
 function track(source){sources.add(source);source.onended=()=>{sources.delete(source);try{source.disconnect();}catch{}};}
 function apply(){if(!ctx)return;const t=ctx.currentTime;master.gain.setTargetAtTime(enabled&&visible?.68:0,t,.025);windGain?.gain.setTargetAtTime(enabled&&visible&&playing?atmosphere.gain:0,t,.16);}
 function ensure(){if(disposed394)return false;if(ctx)return true;try{const C=host.AudioContext||host.webkitAudioContext;if(!C)return false;ctx=new C();master=ctx.createGain();master.gain.value=0;bus=ctx.createDynamicsCompressor();bus.threshold.value=-16;bus.ratio.value=5;bus.connect(master);master.connect(ctx.destination);
 noiseBuffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const data=noiseBuffer.getChannelData(0);let v=0;for(let i=0;i<data.length;i++){v=(v+Math.random()*.04-.02)/1.018;data[i]=clamp(v*4,-1,1);}
 ambient=ctx.createBufferSource();ambient.buffer=noiseBuffer;ambient.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';ambientFilter=filter;filter.frequency.value=atmosphere.frequency;windGain=ctx.createGain();windGain.gain.value=0;ambient.connect(filter);filter.connect(windGain);windGain.connect(bus);ambient.start();apply();return true;}catch{return false;}}
 function loadCries(){if(loading||!ctx||!host.fetch)return;loading=true;for(const id of ids){const url='https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/'+id+'.ogg';host.fetch(url,{mode:'cors',credentials:'omit'}).then(r=>{if(!r.ok)throw Error('cry unavailable');return r.arrayBuffer();}).then(b=>ctx.decodeAudioData(b)).then(b=>{if(b.duration>0&&b.duration<8)buffers.set(id,b);}).catch(()=>{});}}
 function unlock(){if(disposed394||!enabled||!ensure())return;try{const p=ctx.resume();Promise.resolve(p).then(()=>{ready=ctx.state==='running';apply();if(ready)loadCries();}).catch(()=>{});}catch{}}
 function emit(spec){if(!ready||ctx.state!=='running'||sources.size>=28)return;const t=ctx.currentTime+spec.delay,d=spec.d,g=ctx.createGain();let source,tail;
 if(spec.w==='noise'){source=ctx.createBufferSource();source.buffer=noiseBuffer;source.loop=true;const f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=.75;f.frequency.setValueAtTime(spec.f,t);f.frequency.exponentialRampToValueAtTime(Math.max(35,spec.end),t+d);source.connect(f);tail=f;}else{source=ctx.createOscillator();source.type=spec.w;source.frequency.setValueAtTime(spec.f,t);source.frequency.exponentialRampToValueAtTime(Math.max(35,spec.end),t+d);tail=source;}
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(spec.v,t+Math.min(.018,d*.2));g.gain.exponentialRampToValueAtTime(.0001,t+d);tail.connect(g);g.connect(bus);track(source);source.start(t);source.stop(t+d+.02);}
 function play(event,args={}){if(!enabled||!visible||!ready||!ctx||ctx.state!=='running')return false;try{for(const r of soundRecipe(event,args))emit(r);return true;}catch{return false;}}
 function cry(id){if(!enabled||!visible||!ready||!ctx||ctx.state!=='running')return false;const t=ctx.currentTime;if(t-(lastCry.get(id)??-99)<.75)return false;lastCry.set(id,t);const b=buffers.get(id);if(!b)return play('cry',{id});if(sources.size>=28)return false;try{const o=ctx.createBufferSource(),g=ctx.createGain();o.buffer=b;g.gain.value=.18;o.connect(g);g.connect(bus);track(o);o.start();return true;}catch{return play('cry',{id});}}
 function setEnabled(v){enabled=!!v;if(!enabled){generation++;stopVoices();}apply();}
 function setVisible(v){visible=!!v;if(!visible){generation++;stopVoices();}apply();}
 function setPlaying(v){v=!!v;if(playing===v)return;playing=v;if(!v){generation++;stopVoices();}apply();}
 function update(dt,{charge=false,moving=false}={}){if(!enabled||!visible||!playing||!ready)return;clock+=clamp(dt,0,.1);if(clock>=nextBird){nextBird=clock+4+Math.random()*7;const accent=ambientAccent393(atmosphere.sound);if(accent)emit(accent);}if(charge&&clock>=nextCharge){nextCharge=clock+.43;play('charge');}if(moving&&clock>=nextStep){nextStep=clock+.26;play('step');}}
 function ui(f=440,d=.12,type='sine',vol=.05){if(!enabled||!visible||!ready||!ctx||ctx.state!=='running')return;try{emit({f:clamp(f,60,2200),end:Math.max(50,f*.65),d:clamp(d,.04,.22),v:Math.min(vol,.035),w:['sine','triangle','square','sawtooth'].includes(type)?type:'sine',delay:0});}catch{}}
 function setArena(kind,index){atmosphere=atmosphere393(kind,index);if(ctx&&ambientFilter)ambientFilter.frequency.setTargetAtTime(atmosphere.frequency,ctx.currentTime,.25);apply()}
 function dispose(){if(disposed394)return;disposed394=true;playing=false;ready=false;visible=false;stopVoices();buffers.clear();lastCry.clear();try{ambient?.stop();ambient?.disconnect();ambientFilter?.disconnect();windGain?.disconnect();bus?.disconnect();master?.disconnect();ctx?.close()?.catch(()=>{});}catch{}}
 return {dispose,setArena,unlock,setEnabled,setVisible,setPlaying,update,play,cry,ui,stats:()=>({ready,enabled,visible,playing,loadedCries:buffers.size,voices:sources.size})};
}
