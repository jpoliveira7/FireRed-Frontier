from pathlib import Path
import re,subprocess,json
root=Path(__file__).resolve().parent
src=root/'src'
site=root.parent/'pokemon-arena'
game=site/'game.html'
s=game.read_text()
if '/* START54 */' not in s:
 s=re.sub('<style id="(?:staticLobby5302|fixedLobby5303|trainerGate42[5-9])">.*?</style>','',s,flags=re.S)
 s=s.replace('@layer fixedLobby5303,','@layer ui54,')
 s=s.replace('</head>','<style id="ui54"></style></head>',1)
 s=s.replace("const accountActions=document.createElement", "/* START54 *//* END54 */\n const accountActions=document.createElement",1)
 s=s.replace('if(ok)syncWallet381();return ok','if(ok){syncWallet381();window.Arena54?.changed()}return ok')
 s=s.replace('id="acNew52">Criar nova conta','id="acNew52">Conta online')
 s=s.replace("el('acNew52').onclick=()=>showAccounts52('new')","el('acNew52').onclick=()=>window.Arena54.open()")
 s=s.replace("body.append(make('p','Escolhe uma conta.", "body.append(btn('Criar perfil local',()=>showAccounts52('new')));body.append(make('p','Escolhe uma conta.")
 s=s.replace('55.0.0','55.0.1')
code=(src/'account54.js').read_text().replace('/* DIRECT54 */',(src/'direct54.js').read_text())+(src/'lobby54.js').read_text().replace('/* LOBBY54 */',(src/'lobby54.css').read_text())+"""
 installAccount54({id:arenaProfileId52,profiles:ArenaLocalProfiles52,key:ArenaLocalProfiles52.key(arenaProfileId52),readParty:activeParty316,
 readOwned:()=>activeOwned316().map(id=>({id,lv:level(id),type:byId(id).t})),
 ensureLocal(name){if(!existing()){save.trainerProfile={name,createdAt:new Date().toISOString()};if(!persist())throw Error('Falha ao guardar perfil.');update()}},
 reload:()=>reloadAccount()});
 installLobby54();
"""
s=re.sub(r'/\* START54 \*/.*?/\* END54 \*/',lambda m:'/* START54 */\n'+code+'/* END54 */',s,flags=re.S)
s=re.sub('<style id="ui54">.*?</style>',lambda m:'<style id="ui54">'+(src/'interface54.css').read_text()+(src/'rewards541.css').read_text()+'</style>',s,flags=re.S)
a=s.index("let rewardTab281=")
b=s.index("function resetConfirm28()",a)
s=s[:a]+(src/'rewards541.js').read_text().strip()+'\n'+s[b:]
game.write_text(s.replace('55.0.0','55.0.1'))
v=site/'version.json'
meta=json.loads(v.read_text())
blob=subprocess.check_output(['git','hash-object',str(game)],text=True).strip()
for f in ['index.html','sw.js']:
 p=site/f
 p.write_text(p.read_text().replace(meta['gameBlob'],blob).replace('55.0.0','55.0.1'))
meta.update(version='55.0.1',gameVersion='55.0.1',gameBlob=blob,edition='Battle League Revolution')
v.write_text(json.dumps(meta,indent=2)+'\n')
