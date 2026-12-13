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
 t.goto('http://127.0.0.1:'+str(server.server_port))
 t.evaluate("""localStorage.setItem('arena-legends-v1',JSON.stringify({trainerProfile:{name:'Jp'},owned:[25,4],party:[25,4],credits:1790,xp:{25:100},firstSummonFlow53:1}))""")
 t.reload();f=t.frame_locator('#game')
 def click(sel):f.locator(sel).click()
 for w,h in [(393,759),(852,393),(393,852),(375,667),(320,568),(667,375)]:
  t.set_viewport_size(dict(width=w,height=h))
  t.wait_for_timeout(900)
  t.screenshot(path='/tmp/g'+str(w)+'x'+str(h)+'.png')
  boxes=(f.locator('#trainerGate').evaluate("""s=>[...s.querySelectorAll('button')].map(e=>{let b=e.getBoundingClientRect();return [Math.round(b.right),Math.round(b.bottom),e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))]})"""))
  assert len(boxes)==8 and all(hit and (bottom<h*.55 if w<h else right<w*.48) for right,bottom,hit in boxes),boxes
  print(w,h,boxes[-1])
 click('#tgEdit')
 t.screenshot(path='/tmp/edit.png')
 assert not errors,errors
 print('PASS intro')
 b.close()
