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
verified=os.getenv('VERIFIED')=='1'
if verified:
 from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
 from cryptography.hazmat.primitives.serialization import Encoding, PublicFormat
 from base64 import urlsafe_b64encode
 signer=Ed25519PrivateKey.generate()
 os.environ['ADVENTURE_PUBLIC_KEY']=signer.public_key().public_bytes(Encoding.PEM,PublicFormat.SubjectPublicKeyInfo).decode()
with ExitStack() as stack:
 temp=stack.enter_context(tempfile.TemporaryDirectory())
 api=subprocess.Popen(['node','server.mjs'],cwd=os.environ['LEAGUE_DIR'],env={**os.environ,'DB_PATH':temp+'/qa.sqlite','NODE_ENV':'test','PORT':'8199','LEAGUE_DEMO':'1' if demo else '0'})
 stack.callback(api.wait);stack.callback(api.terminate)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(site)))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 pw=stack.enter_context(sync_playwright())
 browser=pw.webkit.launch() if os.getenv('WEBKIT') else pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--disable-gpu','--no-proxy-server'])
 def route(r):
  req=r.request
  if not req.url.startswith('https://pokemon-arena-league-beta.onrender.com/'):return r.abort()
  requests.append(req.url)
  headers={'origin':origin,'content-type':'application/json','Authorization':req.headers.get('authorization','')}
  q=urllib.request.Request('http://127.0.0.1:8199/'+req.url.split('.com/')[1],data=req.post_data_buffer,headers=headers)
  try:response=urllib.request.urlopen(q,timeout=4)
  except urllib.error.HTTPError as ex:response=ex
  raw=response.read()
  if verified and req.url.endswith('/roster') and response.status==200:
   data=json.loads(raw)
   if not data['revision']:
    payload=json.dumps(dict(aud='arena-league-55',subject=data['subject'],revision=1,collection=[dict(id=25,xp=1000),dict(id=4,xp=100)]))
    signed=json.dumps(dict(payload=payload,signature=urlsafe_b64encode(signer.sign(payload.encode())).decode())).encode()
    url='http://127.0.0.1:8199/api/adventure-receipt'
    urllib.request.urlopen(urllib.request.Request(url,data=signed,headers=headers),timeout=4).read()
    raw=urllib.request.urlopen(q,timeout=4).read()
  r.fulfill(status=response.status,body=raw,headers={'access-control-allow-origin':'*','content-type':'application/json'})
 def device(credits):
  c=browser.new_context(viewport=dict(width=393,height=852),is_mobile=True,has_touch=True,service_workers='block')
  t=c.new_page();t.set_default_timeout(9000)
  t.on('pageerror',lambda e:errors.append(str(e)))
  c.route('**/*',lambda r:route(r) if r.request.url.startswith('https:') else r.continue_())
  c.add_init_script('window.WebSocket=class {static OPEN=1;readyState=3;constructor(){setTimeout(()=>this.onclose?.(),20)}}')
  t.goto('http://127.0.0.1:'+str(server.server_port))
  t.evaluate("""credits=>localStorage.setItem('arena-legends-v1',JSON.stringify({trainerProfile:{name:credits===1790?'Jp':'Johnny'},owned:[25,4,133],party:[25,4],credits,xp:{25:100},firstSummonFlow53:1}))""",credits)
  t.reload()
  return t,t.frame_locator('#game')
 def click(f,sel):f.locator(sel).first.click()
 def lobby(f):
  click(f,'#tgSubmit')
  click(f,'#modal header button')
  f.locator('[data-go=arenaPlay240]').wait_for()
 def enter(id):
  t,f=device(id);lobby(f);start=time.monotonic();click(f,'[data-go=arenaPvpOnline]')
  l=t.frame_locator('#arenaPvpPanel iframe')
  l.locator('#pokemonCard:enabled').wait_for()
  print('entry',time.monotonic()-start)
  return t,l
 a,x=enter(1790);b,y=enter(234)
 def info(name):
  a.wait_for_timeout(450)
  print(name,x.locator('body').evaluate("""s=>[s.scrollHeight-innerHeight,...[...s.querySelectorAll('button,select,input')].filter(e=>{let b=e.getBoundingClientRect();return b.height&&(!e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))||b.bottom>innerHeight||b.right>innerWidth)}).map(e=>e.id||e.textContent)]"""))
  a.screenshot(path='/tmp/'+name+'.png')
 a.set_viewport_size(dict(width=393,height=740));info('team');click(x,'#pokemonCard');info('picker');click(x,'#close55')
 if verified:
  assert 'CONFIRMADOS' in x.locator('#rules55').inner_text()
  assert 'Nv. 9' in x.locator('#pokemonCard').inner_text()
  assert x.locator('#pokemon option').count()==2
 click(x,'#casual');x.locator('#cancel:visible').wait_for();info('queue')
 assert x.locator('#pokemonCard').is_disabled() and x.locator('#reserveCard').is_disabled()
 x.locator('#queue').evaluate("e=>{waiting.start-=31000;clock55()}")
 assert 'Ainda' in x.locator('#queue').inner_text()
 start=time.monotonic();click(y,'#casual');x.locator('#battle:visible').wait_for()
 print('match',time.monotonic()-start)
 print("fighters",x.locator("#fighters").inner_text());print("queue time",x.locator("#time").inner_text())
 a.set_viewport_size(dict(width=852,height=393));info('land')
 print(x.locator("#battle").evaluate("""e=>[e.scrollHeight,e.clientHeight,document.querySelector("#leave").getBoundingClientRect().bottom,innerHeight]"""))
 assert 'Jp ·' in x.locator('#fighters').inner_text()
 assert x.locator('#map55').is_visible()
 assert x.locator('#battle').evaluate('e=>e.scrollHeight<=e.clientHeight+1')
 click(x,'[data-action=strike]');a.wait_for_timeout(650);info('hit')
 hp=y.locator('.fighter small').first.inner_text().split()[-1].split('/')
 assert int(hp[0])<int(hp[1])
 if verified:assert int(hp[1])>96 and 'Nv. 9' in x.locator('#fighters').inner_text()
 a.wait_for_timeout(850)
 click(x,'[data-action=swap]');a.wait_for_timeout(850)
 assert 'Charmander' in x.locator('.fighter').first.inner_text()
 a.set_viewport_size(dict(width=393,height=740));info('fight')
 assert x.locator('#leave').evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight')
 a.once('dialog',lambda d:d.accept());click(x,'#leave')
 y.locator('#result').wait_for()
 assert 'Vitória' in y.locator('#result').inner_text()
 assert not errors,errors
 print('PASS 55')
 browser.close()
