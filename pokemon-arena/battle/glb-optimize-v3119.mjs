// Compact only unused animation data; geometry, skins, textures and retained samples are unchanged.
export function compactGLB(bytes,keep){
 const v=new DataView(bytes),n=v.getUint32(12,true),start=28+n;
 if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==bytes.byteLength||v.getUint32(16,true)!==0x4e4f534a||v.getUint32(24+n,true)!==0x004e4942||start+v.getUint32(20+n,true)!==bytes.byteLength)throw Error('GLB inválido');
 const d=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,n))),allowed=new Set(keep);
 if(d.buffers.length!==1||d.extensionsUsed?.some(x=>!['KHR_animation_pointer','KHR_materials_emissive_strength'].includes(x)))throw Error('Estrutura GLB não suportada');
 d.animations=d.animations.filter(a=>allowed.has(a.name));if(d.animations.length!==allowed.size)throw Error('Animações necessárias ausentes');
 const ar=[];for(const m of d.meshes||[])for(const p of m.primitives){for(const k of Object.keys(p.attributes))ar.push([p.attributes,k]);if(p.indices!==undefined)ar.push([p,'indices']);for(const t of p.targets||[])for(const k of Object.keys(t))ar.push([t,k]);}
 for(const s of d.skins||[])if(s.inverseBindMatrices!==undefined)ar.push([s,'inverseBindMatrices']);
 for(const a of d.animations)for(const s of a.samplers)ar.push([s,'input'],[s,'output']);
 function remap(items,refs){const ids=[...new Set(refs.map(([o,k])=>o[k]))].sort((a,b)=>a-b);if(ids.some(i=>!Number.isInteger(i)||i<0||i>=items.length))throw Error('Referência inválida');const map=new Map(ids.map((x,i)=>[x,i]));for(const [o,k] of refs)o[k]=map.get(o[k]);return ids.map(i=>items[i]);}
 d.accessors=remap(d.accessors,ar);const br=[];for(const a of d.accessors){if(a.bufferView!==undefined)br.push([a,'bufferView']);if(a.sparse)br.push([a.sparse.indices,'bufferView'],[a.sparse.values,'bufferView']);}for(const i of d.images||[])if(i.bufferView!==undefined)br.push([i,'bufferView']);
 d.bufferViews=remap(d.bufferViews,br);const chunks=[];let size=0;for(const b of d.bufferViews){const off=b.byteOffset||0;if(b.buffer!==0||off+b.byteLength>d.buffers[0].byteLength)throw Error('Buffer inválido');size=(size+3)&~3;chunks.push([size,new Uint8Array(bytes,start+off,b.byteLength)]);b.byteOffset=size;size+=b.byteLength;}
 size=(size+3)&~3;d.buffers[0].byteLength=size;const json=new TextEncoder().encode(JSON.stringify(d)),j=(json.length+3)&~3,out=new ArrayBuffer(28+j+size),o=new DataView(out),u=new Uint8Array(out);o.setUint32(0,0x46546c67,true);o.setUint32(4,2,true);o.setUint32(8,out.byteLength,true);o.setUint32(12,j,true);o.setUint32(16,0x4e4f534a,true);u.fill(32,20,20+j);u.set(json,20);o.setUint32(20+j,size,true);o.setUint32(24+j,0x004e4942,true);for(const [off,b] of chunks)u.set(b,28+j+off);return out;
}
export async function digestGLB(bytes){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')}
export function autoOptimizeEnabled(){try{return localStorage.getItem('arena-auto-optimize-v3119')==='1'}catch{return false}}
