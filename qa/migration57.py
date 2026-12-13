"""Run against isolated cloud and legacy servers on 18881 and 18882."""
import os, http.server, threading, functools, urllib.request, urllib.error, json
from pathlib import Path
from playwright.sync_api import sync_playwright
site=Path(__file__).resolve().parents[1]/'pokemon-arena'
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(site)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
mapping={'https://pokemon-arena-cloud56.onrender.com':18881,'https://pokemon-arena-league-beta.onrender.com':18882}
errors=[]
def route(r):
 req=r.request
 host=req.url.split('/api/')[0].removesuffix('/health')
 if host not in mapping:return r.abort()
 headers={'origin':'https://pokemon-arena-legends.onrender.com','Content-Type':'application/json','Authorization':req.headers.get('authorization','')}
 q=urllib.request.Request('http://127.0.0.1:'+str(mapping[host])+req.url[len(host):],data=req.post_data_buffer,headers=headers)
 try:res=urllib.request.urlopen(q,timeout=10)
 except urllib.error.HTTPError as ex:res=ex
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
 click('#choices54 button')
 f.get_by_text('Sincronizado · revisão 1').wait_for()
 click('#legacy54');click('#choices54 button:has-text("OldProfile57")')
 f.get_by_text('Confirmar importação').wait_for()
 assert 'OldProfile57' in f.locator('#status54').inner_text()
 click('#choices54 button:has-text("Confirmar")')
 f.get_by_text('Liga importada',exact=False).wait_for()
 assert f.locator('#legacy54').is_hidden()
 assert not errors,errors
 print('PASS WebKit legacy preview, confirmation, server-to-server authenticated transfer')
 b.close()
