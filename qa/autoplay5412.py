import os, http.server, threading, functools
from pathlib import Path
from playwright.sync_api import sync_playwright
site=Path(__file__).resolve().parents[1]/'pokemon-arena'
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(site)))
threading.Thread(target=server.serve_forever,daemon=True).start()
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--disable-gpu','--no-proxy-server'])
 c=b.new_context(viewport=dict(width=393,height=740),is_mobile=True,has_touch=True,service_workers='block')
 t=c.new_page();t.set_default_timeout(5000)
 t.on('pageerror',lambda e:errors.append(str(e)))
 c.route('**/*',lambda r:r.abort() if r.request.url.startswith('https:') else r.continue_())
 url='http://127.0.0.1:'+str(server.server_port)
 t.add_init_script("window.tapped=false;for(const ev of ['pointerdown','touchstart','click','keydown'])addEventListener(ev,e=>{if(e.isTrusted)window.tapped=true},true)")
 for blocked in (False,True):
  if blocked:
   t.add_init_script("""HTMLMediaElement.prototype.play=function(){return Promise.reject(new DOMException('Denied','NotAllowedError'))}
   new MutationObserver(()=>document.querySelectorAll('video[autoplay]').forEach(v=>{v.autoplay=false;v.pause()})).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['autoplay']})""")
  t.goto(url)
  f=t.frame_locator('#game')
  gate=f.locator('#trainerGate')
  gate.wait_for()
  if not blocked:
   f.locator('[data-video-playing=true]').wait_for()
   v=f.locator('#tgVideo425')
   stamp=v.evaluate('v=>v.currentTime')
   t.wait_for_timeout(600)
   assert v.evaluate('v=>!v.paused && v.muted && v.playsInline && v.loop && getComputedStyle(v).opacity==="1" && v.currentTime>'+str(stamp))
  else:
   img=f.locator('.tgPoster427[src*=auto5412]')
   img.wait_for()
   img.evaluate('e=>e.decode()')
   assert img.evaluate('e=>e.naturalWidth===320')
   assert img.evaluate("e=>getComputedStyle(e).zIndex==='-1'")
   bottom=dict(x=0,y=490,width=390,height=240)
   before=t.screenshot(clip=bottom)
   t.wait_for_timeout(500)
   assert before!=t.screenshot(clip=bottom)
  assert not t.evaluate('window.tapped') and not gate.evaluate('()=>window.tapped')
  print('PASS without touch', 'animated fallback' if blocked else 'native video')
 assert not errors,errors
 b.close()
