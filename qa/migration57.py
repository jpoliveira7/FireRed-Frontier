"""Run against isolated cloud and legacy servers on 18881 and 18882."""
import os, http.server, threading, functools, urllib.request, urllib.error, json
from pathlib import Path
from playwright.sync_api import sync_playwright
site=Path(__file__).resolve().parents[1]/'pokemon-arena'
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(site)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
mapping={'https://pokemon-arena-cloud56.onrender.com':18881,'https://pokemon-arena-league-beta.onrender.com':18882}
errors=[];calls=[]
def route(r):
 req=r.request
 host=req.url.split('/api/')[0].removesuffix('/health')
 if host not in mapping:return r.abort()
 headers={'origin':'https://pokemon-arena-legends.onrender.com','Content-Type':'application/json','Authorization':req.headers.get('authorization','')}
 q=urllib.request.Request('http://127.0.0.1:'+str(mapping[host])+req.url[len(host):],data=req.post_data_buffer,headers=headers)
 try:res=urllib.request.urlopen(q,timeout=10)
 except urllib.error.HTTPError as ex:res=ex
 calls.append((req.url.split('/')[-1],res.status))
 r.fulfill(status=res.status,body=res.read(),headers={'access-control-allow-origin':'*','content-type':'application/json'})
with sync_playwright() as pw:
 b=pw.webkit.launch()
 c=b.new_context(viewport=dict(width=393,height=852),is_mobile=True,has_touch=True,service_workers='block')
 c.route('https://**/*',route)
 t=c.new_page();t.on('pageerror',lambda e:errors.append(str(e)));t.set_default_timeout(10000)
 f=t.frame_locator('#game')
 def click(sel):f.locator(sel).first.click()
 def register(name):
  click('#acNew52')
  f.locator('input[name=name]').first.fill(name)
  f.locator('input[name=password]').first.fill('qa-local-only-57')
  click('button[value=register]')
  f.locator('#exit54').wait_for()
 t.goto(base+'/?legacy=1')
 register('OldProfile57')
 t.goto(base)
 register('CloudProfile57')
 f.get_by_text('Sincronizado · revisão 1').wait_for()
 click('#legacy54');click('#choices54 button:has-text("OldProfile57")')
 f.get_by_text('Confirmar importação').wait_for()
 assert 'OldProfile57' in f.locator('#status54').inner_text()
 click('#choices54 button:has-text("Confirmar")')
 f.get_by_text('Liga importada',exact=False).wait_for()
 assert f.locator('#legacy54').is_hidden()
 assert not errors,errors
 print('PASS WebKit legacy preview, confirmation, server-to-server authenticated transfer')
 for prior in ('none','legacy','device'):
  c=b.new_context(viewport=dict(width=393,height=852),is_mobile=True,has_touch=True,service_workers='block')
  c.route('https://**/*',route)
  c.route_web_socket('**/*',lambda ws:ws.on_message(lambda msg:None))
  t=c.new_page();t.on('pageerror',lambda e:errors.append(str(e)));t.set_default_timeout(12000)
  f=t.frame_locator('#game')
  t.goto(base+'/?legacy=1')
  if prior=='legacy':register('OldDirect57')
  f.locator('#tgSubmit').wait_for()
  t.evaluate('''()=>localStorage.setItem('arena-legends-v1',JSON.stringify({trainerProfile:{name:"Jp"},owned:[25,4],party:[25,4],credits:1790,xp:{25:100},firstSummonFlow53:1}))''')
  if prior=='device':
   t.reload();click('#tgSubmit');click('#modal header button');click('[data-go=arenaPvpOnline]')
   old=t.frame_locator('#arenaPvpPanel iframe')
   old.locator('#home').wait_for()
   old.locator('#returnGame').click()
   t.locator('#arenaPvpPanel').wait_for(state='detached')
  calls.clear()
  for i in range(2):
   t.goto(base+'/?visit='+str(i))
   click('#tgSubmit');click('#modal header button');click('[data-go=arenaPvpOnline]')
   league=t.frame_locator('#arenaPvpPanel iframe')
   try:league.locator('#home').wait_for()
   except Exception:
    print('Failure',errors,calls,league.locator('#connecting54').inner_text(),flush=True);raise
   assert not f.locator('#account54').is_visible()
   assert league.locator('#trainer').inner_text()=='Jp'
   assert 'NUVEM' in league.locator('.brand small').inner_text()
   league.locator('#pokemonCard:enabled').wait_for()
   assert league.locator('#pokemon option').all_text_contents()==['Pikachu · Nv. 2','Charmander · Nv. 1']
   league.locator('#returnGame').click()
   t.locator('#arenaPvpPanel').wait_for(state='detached')
  assert calls.count(('register',200))==1,calls
  assert calls.count(('legacy57',200))==int(prior!='none'),calls
  assert ('adventure',200) in calls,calls
  assert t.evaluate("JSON.parse(localStorage['arena-legends-v1']).credits")==1790
  t.reload();click('#acNew52');click('#access54')
  f.get_by_text('Guarda o identificador',exact=False).wait_for()
  assert len(f.locator('#code54').inner_text().split()[-1])==48
  assert not errors,errors
  print('PASS automatic entry, reload, recovery and roster, legacy =',prior)
  c.close()
 b.close()
