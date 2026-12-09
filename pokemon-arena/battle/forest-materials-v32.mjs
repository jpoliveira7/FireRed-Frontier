// Deterministic forest surface and canopy textures. No remote texture dependencies.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function hash(x,y){let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
export function noise(x,y){const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v);}
function fbm(x,y){return .57*noise(x,y)+.28*noise(x*2.13+13,y*2.13+27)+.15*noise(x*4.29+71,y*4.29+9);}
export function groundPixel(u,v){const x=(u-.5)*40,z=(v-.5)*48,n=fbm(x*.9,z*.9),detail=noise(x*22,z*22),fleck=hash(Math.floor(x*55),Math.floor(z*55)),edge=Math.abs(x-.48*Math.sin(z*.28))-(3.5+.24*Math.sin(z*.76)+.5*(n-.5)),d=smooth(.5-edge*1.35);const wear=fbm(x*2.7+52,z*2.7-18),sand=lerp(.70,1.18,wear),grass=lerp(.67,1.2,n);const gravel=detail>.79?18:0,grain=(fleck-.5)*14,shade=1-.19*noise(x*.33+15,z*.30+2);return [clamp((lerp(69*grass,159*sand,d)+grain+gravel*d)*shade,0,255),clamp((lerp(111*grass,133*sand,d)+grain+gravel*d)*shade,0,255),clamp((lerp(42*grass,91*sand,d)+grain+gravel*d)*shade,0,255)];}
export function barkPixel(u,v){const warp=u+.016*Math.sin(v*17)+.008*Math.sin(v*43),ridge=fbm(warp*60,v*4),crack=Math.pow(1-Math.abs(Math.sin(warp*201+v*1.4)),9),moss=smooth((noise(u*8+9,v*9)-.65)*4),a=clamp(72+ridge*88-36*crack+noise(u*190,v*150)*18,0,255);return [lerp(a,a*.68,moss),lerp(a*.72,a*.95,moss),lerp(a*.47,a*.42,moss)];}
export function forestAccents(low=false){const logs=[],ferns=[],flowers=[],pebbles=[];let seed=8261;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),r=(a,b)=>a+(b-a)*rnd();
 for(let i=0;i<8;i++){const side=i%2?1:-1;logs.push({x:side*r(5.1,10.5),z:r(-16,10),length:r(1.0,2.1),radius:r(.12,.25),angle:r(-1.1,1.1)});}
 for(let i=0;i<(low?35:100);i++){const side=i%2?1:-1;ferns.push({x:side*r(4.05,9.3),z:r(-17,11),size:r(.30,.75),angle:r(0,Math.PI*2),color:i%3});}
 for(let i=0;i<(low?70:200);i++)flowers.push({x:(i%2?1:-1)*r(4.0,8.7),z:r(-15,11),size:r(.025,.055),height:r(.13,.25),color:i%3});
 for(let i=0;i<(low?140:400);i++){let x=r(-5.3,5.3),z=r(-14,12);if(Math.abs(x)<2.7&&rnd()<.7)continue;pebbles.push({x,z,size:r(.025,.13),angle:r(0,Math.PI*2),color:r(0,1)});}
 return {logs,ferns,flowers,pebbles};
}
export function lightMood(t,effects){const a=effects?.active,superMove=a?.kind==='super'&&!a.hit,phase=superMove?clamp(a.t/a.dur,0,1):0,dramatic=superMove?Math.sin(phase*Math.PI)*.34:0;return {sun:2.55+.10*Math.sin(t*.19)-dramatic,ambient:1.55-dramatic*.58,rim:.85+.10*Math.sin(t*.23)+dramatic*.9};}
