from pathlib import Path
import json, subprocess
root=Path('pokemon-arena')
source=root/'intro-original.mp4'
video=root/'intro-mobile.mp4'
assert 1024 < video.stat().st_size < source.stat().st_size*.55, 'Mobile video must be substantially smaller'
probe=lambda path:json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)]))
a,b=probe(source),probe(video)
assert abs(float(a['format']['duration'])-float(b['format']['duration']))<.12
assert len(b['streams'])==1 and b['streams'][0]['codec_name']=='h264' and b['streams'][0]['width']==384
assert video.read_bytes().find(b'moov')<video.read_bytes().find(b'mdat')
print('Original:',source.stat().st_size,'Mobile:',video.stat().st_size)
def edit(path,fn):
    p=Path(path)
    old=p.read_text()
    new=fn(old)
    assert new!=old, path
    p.write_text(new)
def once(s,a,b):
    assert s.count(a)==1, a
    return s.replace(a,b)
def shell(s):
    s=s.replace('47.2.4','47.2.5')
    s=once(s,'src="./intro-original.mp4" style="position:absolute;','poster="./intro-fallback-4256.webp" src="./intro-mobile.mp4?v=475000" style="position:absolute;')
    s=once(s,'pointer-events:none;opacity:0"></video>','pointer-events:none;opacity:1"></video>')
    s=once(s,"v.addEventListener('error',()=>{v.style.opacity='0'})","v.addEventListener('error',()=>{if(v.getAttribute('src')!=='./intro-original.mp4'){v.src='./intro-original.mp4';play()}else v.style.opacity='0'})")
    s=once(s,"gateVideoLoaded=true;gateVideo.src='intro-original.mp4';gateSchedule()\")","gateVideoLoaded=true;gateVideo.src='intro-mobile.mp4?v=475000';gateSchedule()\")")
    s=once(s,'.replace("function show(){editing=false;', '''.replace("gateNotPlaying();gateFallback();if(!gateTriedLocal)","gateNotPlaying();gateFallback();if(gateVideo.getAttribute('src')==='intro-mobile.mp4?v=475000'){gateVideo.src='intro-original.mp4';gateSchedule();return}if(!gateTriedLocal)")
  .replace("function show(){editing=false;''')
    s=once(s,'#app #trainerGate[data-video-playing="false"] #tgVideo425{opacity:0!important}','#app #trainerGate[data-video-playing="false"] #tgVideo425{opacity:1!important}')
    return s
edit(root/'index.html',shell)
def worker(s):
    s=s.replace('47.2.4','47.2.5')
    s=once(s,"'intro-fallback-4256.webp','battle/roster-v316.js?v=463000'","'intro-fallback-4256.webp','battle/roster-v316.js?v=463000','intro-mobile.mp4?v=475000'")
    s=once(s," const p=u.pathname.slice(base.pathname.length);",''' const p=u.pathname.slice(base.pathname.length);
 if(p==='intro-mobile.mp4'&&u.searchParams.get('v')==='475000'){
  e.respondWith((async()=>{
   try{
    const cache=await caches.open(CACHE),key=new URL('intro-mobile.mp4?v=475000',root).href,hit=await cache.match(key);
    if(!hit)return fetch(e.request);
    const range=e.request.headers.get('Range');if(!range)return hit;
    const m=/^bytes=(\\d+)-(\\d*)$/.exec(range);if(!m)return fetch(e.request);
    const bytes=await hit.arrayBuffer(),start=Number(m[1]),end=m[2]?Math.min(Number(m[2]),bytes.byteLength-1):bytes.byteLength-1;
    if(start>=bytes.byteLength||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.byteLength}});
    return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+bytes.byteLength}})
   }catch{return fetch(e.request)}
  })());return;
 }''')
    return s
edit(root/'sw.js',worker)
edit(root/'version.json',lambda s:once(s,'"47.2.4"','"47.2.5"'))
edit('scripts/arena-release.mjs',lambda s:once(s,'''!game.includes('<meta name="arena-release" content="'+m.version+'">')''','''!game.includes('<meta name="arena-release" content="'+(m.gameVersion||m.version)+'">')'''))
