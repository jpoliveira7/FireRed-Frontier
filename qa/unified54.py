"""Run from repo root with LEAGUE_DIR pointing to the matching backend checkout."""
import sqlite3, os, http.server, threading, functools, subprocess, tempfile, time, urllib.request, urllib.error, json
from pathlib import Path
from playwright.sync_api import sync_playwright
from contextlib import ExitStack
site=Path(__file__).resolve().parents[1]/'pokemon-arena'
origin='https://pokemon-arena-legends.onrender.com'
errors=[]
demo=os.getenv('TEST_DEMO')=='1'
requests=[]
with ExitStack() as stack:
 temp=stack.enter_context(tempfile.TemporaryDirectory())
 api=subprocess.Popen(['node','server.mjs'],cwd=os.environ['LEAGUE_DIR'],env={**os.environ,'DB_PATH':temp+'/qa.sqlite','NODE_ENV':'test','PORT':'8198','LEAGUE_DEMO':'1' if demo else '0'})
 stack.callback(api.wait);stack.callback(api.terminate)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(site)))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 pw=stack.enter_context(sync_playwright())
 browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--disable-gpu','--no-proxy-server'])
 def route(r):
  req=r.request
  if not req.url.startswith('https://pokemon-arena-league-beta.onrender.com/'):return r.abort()
  requests.append(req.url)
  headers={'origin':origin,'content-type':'application/json','Authorization':req.headers.get('authorization','')}
  q=urllib.request.Request('http://127.0.0.1:8198/'+req.url.split('.com/')[1],data=req.post_data_buffer,headers=headers)
  try:response=urllib.request.urlopen(q)
  except urllib.error.HTTPError as ex:response=ex
  r.fulfill(status=response.status,body=response.read(),headers={'access-control-allow-origin':'*','content-type':'application/json'})
 def device(credits):
  c=browser.new_context(viewport=dict(width=393,height=852),is_mobile=True,has_touch=True,service_workers='block')
  t=c.new_page();t.set_default_timeout(9000)
  t.on('pageerror',lambda e:errors.append(str(e)))
  c.route('**/*',lambda r:route(r) if r.request.url.startswith('https:') else r.continue_())
  c.route_web_socket('**/*',lambda ws:ws.on_message(lambda msg:None))
  t.goto('http://127.0.0.1:'+str(server.server_port))
  t.evaluate("""credits=>localStorage.setItem('arena-legends-v1',JSON.stringify({trainerProfile:{name:credits===1790?'Jp':'Johnny'},owned:[25,4],party:[25,4],credits,xp:{25:100},firstSummonFlow53:1}))""",credits)
  t.reload()
  return t,t.frame_locator('#game')
 def click(f,sel):f.locator(sel).first.click()
 def auth(f,action):
  click(f,'#acNew52');f.locator('#credentials54 input[name=password]').fill('local-only-pass54')
  click(f,'button[value='+action+']')
  f.locator('#exit54' if demo else '#choices54 button').first.wait_for()
 def lobby(f):
  click(f,'#tgSubmit')
  click(f,'#modal header button')
  f.locator('[data-go=arenaPlay240]').wait_for()
 if os.getenv('TEST_DIRECT')=='1':
  assert demo
  t,f=device(1790);lobby(f)
  def enter(sel):
   click(f,sel)
   assert not f.locator('#account54').is_visible()
   league=t.frame_locator('#arenaPvpPanel iframe')
   try:league.locator('#home').wait_for()
   except Exception:
    print('Failure',errors,requests,league.locator('#connecting54').inner_text(),flush=True)
    raise
   assert league.locator('#trainer').inner_text()=='Jp'
   assert not league.locator('#register').count()
   t.wait_for_timeout(300)
   t.screenshot(path='/tmp/auto54.png')
   click(league,'#returnGame')
   t.locator('#arenaPvpPanel').wait_for(state='detached')
  enter('[data-go=arenaPvpOnline]')
  t.reload();lobby(f)
  click(f,'[data-go=arenaPlay240]')
  for w,h in [(393,852),(852,393)]:
   t.set_viewport_size(dict(width=w,height=h));t.wait_for_timeout(300)
   t.screenshot(path='/tmp/online'+str(w)+'.png')
   rects=f.locator('#modes button[data-mode]').evaluate_all('bs=>bs.map(b=>b.getBoundingClientRect().toJSON())')
   assert len(rects)==5,rects
   assert all(b['width']>0 and b['height']>=44 and b['bottom']<=h+1 and b['right']<=w+1 for b in rects),rects
  enter('[data-mode=online54]')
  with sqlite3.connect(temp+'/qa.sqlite') as db:
   assert db.execute('select count(*) from users').fetchone()[0]==1
   db.execute('delete from sessions')
  enter('[data-go=arenaPvpOnline]')
  assert sum(u.endswith('/login') for u in requests)==1,requests
  assert sum(u.endswith('/register') for u in requests)==1,requests
  assert t.evaluate("JSON.parse(localStorage['arena-legends-v1']).credits")==1790
  assert not errors,errors
  print('PASS Jp one-tap online from lobby and mode selector, retained identity and progress')
  browser.close()
  raise SystemExit(0)
 t,f=device(500);auth(f,'register')
 code=f.locator('#code54').inner_text().split()[-1];assert len(code)==48
 if demo:
  assert not f.locator('#sync54').is_visible()
  f.get_by_text('Beta temporária',exact=False).wait_for()
 else:
  click(f,'#choices54 button')
  f.get_by_text('Sincronizado · revisão 1').wait_for()
 click(f,'#dismiss54')
 t.reload()
 lobby(f)
 for w,h in [(393,852),(852,393)]:
  t.set_viewport_size(dict(width=w,height=h));t.wait_for_timeout(250)
  assert t.evaluate('document.documentElement.scrollHeight<=innerHeight && document.documentElement.scrollWidth<=innerWidth')
  rects=f.locator('arena-lobby button:visible').evaluate_all('bs=>bs.map(b=>b.getBoundingClientRect().toJSON())')
  assert len(rects)>=17
  for i,a in enumerate(rects):
   assert a['x']>=0 and a['y']>=0 and a['right']<=w+1 and a['bottom']<=h+1,a
   for b in rects[i+1:]:
    assert min(a['right'],b['right'])-max(a['left'],b['left'])<1 or min(a['bottom'],b['bottom'])-max(a['top'],b['top'])<1,(i,a,b)
  t.screenshot(path='/tmp/layout54-'+str(w)+'.png')
 t.set_viewport_size(dict(width=393,height=852))
 click(f,'[data-go=arenaPvpOnline]')
 league=t.frame_locator('#arenaPvpPanel iframe')
 league.locator('#home').wait_for()
 assert league.locator('#trainer').inner_text()=='Johnny'
 assert not league.locator('#register').count()
 t.wait_for_timeout(300);t.screenshot(path='/tmp/league54.png')
 t.set_viewport_size(dict(width=852,height=393));t.wait_for_timeout(300);t.screenshot(path='/tmp/leagueLand.png')
 click(league,'#returnGame')
 if demo:
  assert not errors,errors
  assert not any('/api/adventure' in url for url in requests)
  assert t.evaluate("JSON.parse(localStorage['arena-legends-v1']).credits")==500
  print('PASS beta login, local progress, reload, layout, League SSO without cloud requests')
  browser.close()
  raise SystemExit(0)
 t2,f2=device(77);auth(f2,'login')
 click(f2,'#choices54 button');t2.wait_for_timeout(1100)
 assert t2.evaluate("JSON.parse(localStorage['arena-legends-v1']).credits")==500
 assert t2.evaluate("Object.keys(localStorage).some(k=>k.includes('archive54')&&JSON.parse(localStorage[k]).credits===77)")
 # A second device changes the adventure while the first is offline.
 t2.evaluate('''()=>{const k="arena-legends-v1",s=JSON.parse(localStorage[k]);s.credits=521;localStorage[k]=JSON.stringify(s)}''')
 t2.reload()
 click(f2,'#acNew52')
 f2.get_by_text('revisão 2').wait_for()
 t.reload();click(f,'#acNew52')
 f.locator('#choices54 button').first.wait_for()
 assert '521' in f.locator('#status54').inner_text()
 assert t.evaluate("JSON.parse(localStorage['arena-legends-v1']).credits")==500
 click(f,'#exit54')
 f.locator('#credentials54').wait_for()
 click(f,'#recover54')
 f.locator('#credentials54 input[name=name]').fill('Johnny')
 f.locator('input[name=password]').fill('changed-local-pass54')
 f.locator('input[name=code]').fill(code)
 click(f,'button[value=login]')
 f.get_by_text('Palavra-passe alterada. Volta a entrar.').wait_for()
 assert f.locator('#code54').inner_text().split()[-1]!=code
 assert not errors,errors
 print('PASS account migration, reload, layout, League SSO and second device restore')
 browser.close()
