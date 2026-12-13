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
 def validate(name):
  t.wait_for_timeout(380)
  t.screenshot(path='/tmp/'+name+'.png')
  result=f.locator('.club541').evaluate("""s=>[s.scrollHeight-s.clientHeight,s.scrollWidth-s.clientWidth,...[...s.querySelectorAll('button,input')].filter(e=>{let b=e.getBoundingClientRect();return b.height<43||b.left<0||b.right>innerWidth+1||b.bottom>innerHeight+1||!e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))}).map(e=>e.id||e.textContent)]""")
  print(name,result,flush=True)
  assert result==[0,0],result
 click('#tgSubmit')
 for w,h in [(393,740),(852,393),(393,852)]:
  t.set_viewport_size(dict(width=w,height=h))
  for tab in ['daily','missions','pass','extra']:
   click('[data-rewardtab281='+tab+']')
   validate(tab+str(h))
   if tab=='daily':
    click('#rBonus');validate('bonus'+str(h));click('#rBonus')
   if tab=='pass':
    for _ in range(9):click('#passNext386')
    assert 'Nv. 50' in f.locator('.rRoad').inner_text()
    click('#passPrev386')
 click('[data-rewardtab281=daily]')
 click('[data-r28=login]')
 assert f.locator('[data-r28=login]').is_disabled()
 validate('claimed')
 click('#rBonus');click('[data-r28=welcome]')
 assert f.locator('[data-r28=welcome]').is_disabled()
 click('#rewardClose28')
 assert not errors,errors
 print('PASS rewards 541')
 b.close()
