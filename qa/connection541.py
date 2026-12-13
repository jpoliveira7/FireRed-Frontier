import os,http.server,threading,functools
from pathlib import Path
from playwright.sync_api import sync_playwright
site=Path(__file__).resolve().parents[1]/'pokemon-arena'
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(site)))
threading.Thread(target=server.serve_forever,daemon=True).start()
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--disable-gpu','--no-proxy-server'])
 c=b.new_context(viewport=dict(width=393,height=740),is_mobile=True,has_touch=True)
 t=c.new_page();t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(10000)
 t.add_init_script("""window.leagueSession54=()=>new Promise((resolve,reject)=>{window.failConnection=()=>reject(new TypeError('offline'))})""")
 t.goto('http://127.0.0.1:'+str(server.server_port)+'/league/index.html')
 def snapshot(stage):
  t.wait_for_timeout(300)
  t.screenshot(path='/tmp/'+stage+'.png')
  assert t.evaluate("""()=>document.documentElement.scrollHeight<=innerHeight && document.documentElement.scrollWidth<=innerWidth && [...document.querySelectorAll('button')].filter(e=>e.getClientRects().length).every(e=>e.getBoundingClientRect().bottom<=innerHeight+1)""")
 t.locator('#auth').wait_for()
 snapshot('connectPortrait')
 t.set_viewport_size(dict(width=852,height=393))
 snapshot('connectLandscape')
 t.get_by_text('O servidor pode demorar',exact=False).wait_for()
 t.evaluate('window.failConnection()')
 t.locator('#retry54:enabled').wait_for()
 snapshot('errorLandscape')
 t.set_viewport_size(dict(width=393,height=740))
 snapshot('errorPortrait')
 t.locator('#retry54').click()
 t.locator('#retry54:disabled').wait_for(state='attached')
 assert not errors,errors
 print('PASS delayed connection, offline response, retry, both orientations')
 b.close()
