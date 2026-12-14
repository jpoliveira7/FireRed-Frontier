// Palette, depth and original ambient synthesis settings by arena.
const profiles={
 forest:[0xffe1ac,0xc7ecff,0x4c715a,2.45,1.34,10,43,760,.037,'forest'],
 cave:[0xd7dbff,0xb1a1ff,0x4c5065,1.83,1.30,8,32,290,.027,'cave'],
 volcano:[0xffb276,0xff8049,0x65392e,2.6,1.2,9,36,180,.046,'volcano'],
 lake:[0xffe7c0,0x89e4ff,0x4a8a89,2.35,1.43,12,46,1050,.038,'water'],
 beach:[0xffe4a2,0xc3edff,0x8c9974,2.75,1.48,14,53,1080,.043,'water'],
 ruins:[0xffdeb2,0xb5d7bc,0x767658,2.42,1.25,10,42,540,.031,'wind'],
 city:[0xd1eaff,0xe081fa,0x586783,2.18,1.48,15,54,390,.024,'electric'],
 snow:[0xe0efff,0xb4d5ff,0x7f9bbb,2.22,1.48,10,40,850,.036,'wind'],
 swamp:[0xc7e2ad,0x99c9c2,0x3f5448,1.85,1.2,7,30,420,.031,'water'],
 dojo:[0xffd49a,0xa8b8e1,0x6b4d45,2.45,1.28,12,44,320,.015,'quiet'],
 lab:[0xb9eaff,0x65e7ec,0x32475b,2.15,1.35,12,45,470,.023,'electric'],
 desert:[0xffce8b,0xdbeaff,0x987451,2.75,1.32,12,52,650,.039,'wind'],
 castle:[0xdbccff,0x8795ee,0x565064,1.91,1.25,9,35,260,.024,'cave'],
 sky:[0xffedc6,0x90c9ff,0x7794af,2.55,1.5,16,55,970,.041,'wind'],
 power:[0xffd977,0x7ebdff,0x4c4e49,2.12,1.12,11,44,320,.026,'electric'],
 garden:[0xffdbb0,0xd8e8ff,0x5c8567,2.4,1.45,11,46,730,.032,'forest']
};
const evening600={
 16:[0xb2deff,0x68fff1,0x34446a,1.97,1.48,10,39,360,.025,'cave'],
 17:[0xffbd80,0xca97ff,0x553751,2.25,1.31,13,48,410,.026,'wind'],
 18:[0xcbceff,0x94ccff,0x41476c,1.98,1.45,17,56,710,.022,'wind']
};
export function atmosphere393(kind,index=0){
 const [sun,rim,ground,key,fill,near,far,frequency,gain,sound]=evening600[index]||profiles[kind]||profiles.forest;
 return {sun,rim,ground,key,fill,near,far,frequency,gain,sound}
}
const clamp=x=>Math.max(0,Math.min(1,x));
export function lighting393(profile,t,effects){
 const a=effects?.active,phase=a?.kind==='super'&&!a.hit?clamp(a.t/a.dur):0;
 const quiet=!!effects?.reduceMotion,dramatic=quiet?0:Math.sin(phase*Math.PI),time=Number.isFinite(t)?t:0;
 const hit=effects?.fx?.find(f=>f.actual&&f.t>=0&&f.t<.24),flash=!quiet&&hit?.kind==='super'&&!hit.blocked?.075*(1-hit.t/.24):0;
 return {key:profile.key*(1-.13*dramatic)+(quiet?0:.045*Math.sin(time*.21)),fill:Math.max(.7,profile.fill-.22*dramatic),rim:.78+.34*dramatic+flash};
}
export function shadow393(lift,low){
 const h=clamp((Number.isFinite(lift)?lift:0)/1.4);
 return {width:1.25+h*.6,depth:1.08+h*.5,opacity:(low?.46:.32)*(1-h*.7)}
}
export function ambientAccent393(sound){
 return sound==='forest'?{f:1800,end:3300,d:.13,v:.022,w:'sine',delay:0}:sound==='electric'?{f:96,end:82,d:.35,v:.018,w:'triangle',delay:0}:sound==='water'?{f:660,end:340,d:.62,v:.025,w:'noise',delay:0}:sound==='volcano'?{f:165,end:95,d:.85,v:.024,w:'noise',delay:0}:sound==='cave'?{f:450,end:260,d:.52,v:.016,w:'sine',delay:0}:sound==='wind'?{f:440,end:920,d:.55,v:.021,w:'noise',delay:0}:null;
}
