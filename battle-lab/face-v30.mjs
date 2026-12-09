// Original facial atlases. Only known material names on the two inspected GLBs.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function faceFrames(id,mode,age,time,hp,phase,kind){
 const tired=hp<.30,blink=((time+1.23)%3.85)<.115;
 let eye=tired?1:0,mouth=0;
 if(mode==='idle'){const breath=((time+.6)%2.9)<.25;mouth=tired?(breath?2:1):0;eye=blink?2:tired?1:0;}
 else if(mode==='run'||mode==='dodge'){eye=mode==='dodge'?1:0;mouth=1;}
 else if(mode==='charge'||mode==='guard'||mode==='wind'){eye=1;mouth=mode==='guard'?0:1;}
 else if(mode==='attack'||mode==='rush'){eye=phase<.12?0:1;mouth=phase<.23?1:phase<.68?3:phase<.86?2:0;if(kind==='super'&&phase>.2&&phase<.8)mouth=3;}
 else if(mode==='hit'){eye=age<.24?2:1;mouth=age<.35?3:1;}
 else if(mode==='faint'){eye=2;mouth=0;}
 else if(mode==='intro'||mode==='win'){eye=blink||mode==='win'&&age>.25?2:0;mouth=mode==='win'?3:1;}
 if(id===16){eye=eye===2?3:eye===1?(Math.floor(time*1.6)%2?1:2):0;mouth=0;}
 return {eye,mouth};
}
// UVs are glTF texture coordinates (top-to-bottom with flipY=false).
// Guard against changed asset layouts: never shift an atlas spanning several rows.
export function atlasRow(lo,hi){if(!Number.isFinite(lo)||!Number.isFinite(hi)||hi<lo||lo<-.02||hi>1.02)return -1;const row=clamp(Math.floor((lo+hi)*2),0,3);return lo>=row*.25-.014&&hi<=(row+1)*.25+.014?row:-1;}
export function atlasShift(base,next,flipY=false){return (clamp(next,0,3)-base)*.25*(flipY?-1:1);}
function compositeBirdEyes(map){
 const im=map.image,w=im?.width,h=im?.height;if(w!==128||h!==256)return null;
 try{const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');if(!ctx)return null;ctx.drawImage(im,0,0,w,h);
 // Row 2 contains the narrowed left eye; row 1 contains the narrowed right eye.
 ctx.drawImage(im,0,h/2,w/2,h/4,0,h*3/4,w/2,h/4);
 ctx.drawImage(im,w/2,h/4,w/2,h/4,w/2,h*3/4,w/2,h/4);
 return c;}catch{return null;}
}
export function attachFace(model,id,T){const channels=[];if(id!==25&&id!==16)return channels;
 model.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes.uv||!o.material)return;
 const mats=Array.isArray(o.material)?o.material:[o.material],out=mats.slice();let changed=false;
 for(let i=0;i<mats.length;i++){const mat=mats[i],name=mat.name,role=id===25?(name==='Mouth'?'mouth':name==='material'?'eye':null):name==='Eye'?'eye':null;if(!role||!mat.map)continue;
 const old=mat.map,im=old.image;if(im?.width!==128||im?.height!==256)continue;
 const uv=o.geometry.attributes.uv,v=new T.Vector2();old.updateMatrix();let lo=Infinity,hi=-Infinity;
 for(let k=0;k<uv.count;k++){v.set(uv.getX(k),uv.getY(k)).applyMatrix3(old.matrix);const y=old.flipY?1-v.y:v.y;lo=Math.min(lo,y);hi=Math.max(hi,y);}
 const base=atlasRow(lo,hi);if(base<0)continue;
 const tex=old.clone();let combined=false;if(id===16){const c=compositeBirdEyes(old);if(c){tex.source=new T.Source(c);combined=true;}}
 tex.needsUpdate=true;const m=mat.clone();m.map=tex;m.needsUpdate=true;out[i]=m;changed=true;channels.push({role,tex,base,originalY:tex.offset.y,current:base,combined});
 }
 if(changed)o.material=Array.isArray(o.material)?out:out[0];
 });return channels;}
export function updateFace(channels,id,mode,age,time,hp,phase,kind){const f=faceFrames(id,mode,age,time,hp,phase,kind);for(const c of channels){let next=f[c.role];if(id===16&&next===3&&!c.combined)next=1;if(c.current===next)continue;c.current=next;c.tex.offset.y=c.originalY+atlasShift(c.base,next,c.tex.flipY);c.tex.updateMatrix();}}
