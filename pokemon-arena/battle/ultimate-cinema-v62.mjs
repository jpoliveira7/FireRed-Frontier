import {flightHeight} from './trajectory-v427.mjs?v=427000';
const tau=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=u=>{u=clamp(u);return u*u*(3-2*u)};
// Hand-directed signature families. Each species also has a deterministic rhythm and angle.
const directed=Object.freeze({
 25:'thunder',82:'magnetic',100:'thunder',417:'thunder',479:'magnetic',
 4:'flame',6:'inferno',58:'flame',59:'comet',156:'flame',157:'eruption',637:'inferno',936:'beam',937:'blades',
 52:'claws',57:'claws',68:'fists',296:'fists',335:'claws',215:'blades',123:'blades',658:'shuriken',1006:'blades',887:'darts',
 80:'psychic',150:'psychic',151:'orbit',196:'beam',203:'psychic',447:'aura',448:'aura',
 183:'tide',194:'tide',195:'vortex',382:'tide',418:'vortex',88:'vortex',454:'claws',
 93:'shadow',94:'shadow',197:'eclipse',200:'eclipse',778:'shadow',999:'orbit',
 147:'spiral',149:'meteor',384:'comet',706:'meteor',383:'eruption',246:'meteor',248:'eruption',
 132:'orbit',133:'comet',128:'comet',214:'comet',242:'orbit',331:'thorns',333:'spiral',701:'comet',744:'meteor',745:'blades',10152:'spiral',478:'snow',959:'hammer',1000:'coins'
});
const fallback={storm:'meteor',beam:'beam',orbit:'orbit',comet:'comet',spiral:'spiral',vortex:'vortex',slashes:'blades'};
const poses={thunder:[.23,.27],magnetic:[.16,.08],flame:[.27,-.11],inferno:[.12,.15],comet:[.13,-.17],eruption:[.22,.25],beam:[.04,.02],blades:[.28,-.04],claws:[.30,-.10],fists:[.13,-.14],shuriken:[.31,.04],darts:[.19,.13],psychic:[.23,.20],orbit:[.32,.08],aura:[.08,-.06],tide:[.24,.08],vortex:[.28,.19],shadow:[.27,-.04],eclipse:[.14,.20],spiral:[.31,.02],meteor:[.14,.26],thorns:[.20,-.12],snow:[.21,.17],hammer:[.19,-.18],coins:[.27,.14]};
export function ultimateDirection62(species,signature){
 const id=Math.max(0,Math.floor(Number(species)||0)),seed=((id*2654435761)>>>0)/4294967296;
 const family=directed[id]||fallback[signature]||'beam',pair=poses[family];
 return {family,seed,spin:id%2?1:-1,tempo:.8+seed*.55,orbit:pair[0]*(.8+seed*.4),lift:pair[1],angle:seed*tau};
}
export function sampleUltimate62(s,low=false,palette=()=>[0xe7d2af,0xfff6dd,0xc4e4f6]){
 const out={sprites:[],lines:[],rings:[]};
 if(!s||s.sequence||s.reduceMotion)return out;
 const a=s.active,contact=[...(s.fx||[])].reverse().find(f=>f.actual&&!f.blocked&&f.kind==='super'&&f.t>=0&&f.t<.48&&Number.isFinite(f.x+f.z));
 if(!contact&&(!a||a.kind!=='super'||a.hit))return out;
 const flight=!contact&&a.launched?(s.projectiles||[]).find(p=>!p.dead&&p.kind==='super'):null;
 if(!contact&&a.launched&&!flight)return out;
 const phase=contact?'impact':flight?'flight':'charge',source=contact||a,profile=ultimateDirection62(source.species,source.signature);
 const f=profile.family,colors=palette(source.type||s.playerType||'normal'),origin=contact||flight||s.player;
 if(!origin||!Number.isFinite(origin.x+origin.z))return out;
 const H=clamp(Number.isFinite(contact?s.enemyHeight:s.playerHeight)?(contact?s.enemyHeight:s.playerHeight):1.4,.15,4);
 const base=clamp(H*.48,.18,1.3),t=Number.isFinite(s.time)?s.time:0;
 const u=contact?clamp(contact.t/.48):flight?clamp(1-(Number.isFinite(flight.life)?flight.life:1)/1.6):clamp(a.t/Math.max(.01,a.dur*.42));
 const fade=contact?(1-u)**1.5:flight?.7:smooth(u)*.9;
 if(!(fade>.01))return out;
 const y=contact?H*.5:flight&&s.player&&s.enemy?flightHeight(s.player,s.enemy,flight,s.playerHeight,s.enemyHeight)(0):H*.56;
 const radius=base*(contact?.4+1.6*smooth(u):flight?.52:1.28-.52*smooth(u)),n=low?5:10;
 const at=(ang,r,h)=>[origin.x+Math.cos(ang)*r,Math.max(.04,y+h),origin.z+Math.sin(ang)*r];
 const line=(p,q,col,alpha)=>{if(alpha>.01&&p.concat(q).every(Number.isFinite))out.lines.push({a:p,b:q,color:col,alpha:clamp(alpha)})};
 const spark=(p,size,col,alpha)=>{if(alpha>.01&&p.every(Number.isFinite))out.sprites.push({x:p[0],y:p[1],z:p[2],size,color:col,alpha:clamp(alpha)})};
 for(let i=0;i<n;i++){
  const q=profile.angle+i*tau/n+profile.spin*t*profile.tempo*1.6,j=i/n;
  let p,b;
  switch(f){
   case 'thunder':case 'magnetic':p=at(q,radius*.92,base*(.9+.3*Math.sin(q)));b=at(q+.18,radius*.58,base*.22);break;
   case 'flame':case 'inferno':case 'eruption':p=at(q,radius,-base*.4);b=at(q+.36,radius*.76,base*(.55+.45*Math.sin(q*2)));break;
   case 'blades':case 'claws':case 'shuriken':case 'darts':p=at(q,radius,base*Math.sin(q)*.65);b=at(q+.43,radius*.82,base*Math.sin(q+.8)*.62);break;
   case 'fists':case 'hammer':p=at(q,radius*.7,base*.75);b=at(q,radius,-base*.33);break;
   case 'psychic':case 'orbit':case 'aura':case 'eclipse':p=at(q,radius,base*Math.sin(q*2)*.55);b=at(q+.4,radius,base*Math.sin((q+.4)*2)*.55);break;
   case 'tide':case 'vortex':case 'spiral':p=at(q,radius*(.62+j*.38),base*(j-.5));b=at(q+.42,radius*(.62+j*.38),base*(j-.35));break;
   case 'shadow':p=at(q,radius,base*Math.sin(q)*.4);b=at(q-.6,radius*.51,base*.65);break;
   case 'meteor':case 'snow':case 'coins':p=at(q,radius,base*(.9+j*.8));b=at(q+.12,radius*.82,base*(.36+j*.8));break;
   case 'thorns':p=at(q,radius*.65,-base*.4);b=at(q,radius,base*.62);break;
   case 'comet':p=at(q,radius*.82,base*Math.cos(q)*.6);b=at(q+.23,radius*.37,base*.13);break;
   default:p=at(q,radius,base*.12);b=at(q+.2,radius*.65,base*.12);
  }
  line(p,b,colors[i%3],fade*.65);
  if(i%2===0)spark(b,base*(.09+.04*(i%3)),colors[1],fade*.64);
 }
 if(phase!=='flight')out.rings.push({x:origin.x,y:.052,z:origin.z,r:Math.max(.08,radius),color:colors[0],alpha:fade*.34});
 return out;
}
