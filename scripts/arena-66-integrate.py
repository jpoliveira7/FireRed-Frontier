#!/usr/bin/env python3
"""Apply the 66.0.0 integration to an unmodified 65.0.0 checkout."""
import pathlib,json,hashlib,zipfile,sys,re,subprocess
root=pathlib.Path(__file__).resolve().parents[1]
P=root/'pokemon-arena'
archive=pathlib.Path(sys.argv[1])
digest='ddf55220d34369275f4082c1457a2c1e4077529178e3e110b99bd5103c8506e3'
assert hashlib.sha256(archive.read_bytes()).hexdigest()==digest
with zipfile.ZipFile(archive) as z:
    pre=json.loads(z.read('preflight.json'))['models']
    manifest=json.loads(z.read('asset-manifest-addon.json'))
    assert manifest['modelCount']==7
    for id,s in manifest['models'].items():
        b=z.read('pokemon-arena/models/'+id+'.glb')
        assert len(b)==s['bytes'] and hashlib.sha256(b).hexdigest()==s['sha256']
        assert pre[id]['size']==s['bytes'] and pre[id]['sha']==s['sha256']
# ID, Pokédex height in dm, PT types, engine types, balanced stats, base stats,
# first two specials (name, PT type, engine type, kind), ultimate.
rows=[
(669,1,['Fada'],['fairy'],[134,16,156,.85,25,1.10,'Suporte especial','R'],[44,38,39,42],['Vento Feérico','Fada','fairy','shot'],['Voz Desarmante','Fada','fairy','shot'],['Jardim Encantado','fairy','orbit']),
(185,12,['Pedra'],['rock'],[175,32,124,1.34,14,.96,'Tanque físico','SR'],[70,100,115,30],['Martelo de Madeira','Planta','grass','lunge'],['Deslizamento','Pedra','rock','shot'],['Avalanche Rochosa','rock','storm']),
(334,11,['Dragão','Voador'],['dragon','flying'],[178,23,180,1.12,25,1.27,'Defensivo aéreo','SR'],[75,70,90,80],['Bicada','Voador','flying','lunge'],['Pulso do Dragão','Dragão','dragon','shot'],['Vendaval Dracónico','dragon','spiral']),
(172,3,['Elétrico'],['electric'],[112,19,185,.75,22,.80,'Ofensivo veloz','R'],[20,40,15,60],['Ataque Rápido','Normal','normal','lunge'],['Choque do Trovão','Elétrico','electric','shot'],['Tempestade Elétrica','electric','storm']),
(704,3,['Dragão'],['dragon'],[145,19,128,.84,23,1.17,'Defensivo especial','R'],[45,50,35,40],['Investida','Normal','normal','lunge'],['Pulso do Dragão','Dragão','dragon','shot'],['Dilúvio Dracónico','dragon','vortex']),
(453,7,['Veneno','Lutador'],['poison','fighting'],[146,25,155,.90,22,.91,'Ofensivo híbrido','R'],[48,61,40,50],['Golpe de Karaté','Lutador','fighting','lunge'],['Bomba de Lodo','Veneno','poison','shot'],['Impacto Venenoso','poison','slashes']),
(192,8,['Planta'],['grass'],[175,23,122,.95,32,1.12,'Ofensivo especial','SR'],[75,75,55,30],['Folha Navalha','Planta','grass','shot'],['Raio Solar','Planta','grass','beam'],['Tempestade Solar','grass','beam'])]
ids=[r[0] for r in rows]
assert set(pre)==set(map(str,ids))
J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
def prefix(o): return J(o)[1:-1]+','
def insert(s,a,b):
    if a not in s: raise ValueError('Missing anchor '+a)
    return s.replace(a,a+b,1)
def repl(s,a,b):
    if a not in s: raise ValueError('Missing anchor '+a)
    return s.replace(a,b)
def read(n): return (root/n).read_text(encoding='utf-8')
def write(n,s): (root/n).write_text(s,encoding='utf-8')
def edit(n,fn): write(n,fn(read(n)))
def pa(n): return 'pokemon-arena/'+n
assert json.loads(read(pa('version.json')))['version']=='65.0.0'
profiles={i:p for i,h,t,et,p,b,a,c,u in rows}
ult={i:u for i,h,t,et,p,b,a,c,u in rows}
specs={i:{k:pre[str(i)][k] for k in ('name','kind','shiny','size','sha','count','clips')} for i in ids}
def move(m,second):
    name,pt,et,kind=m
    return [name,kind,2.4 if second else 1.65,330 if second else 135 if kind=='lunge' else 300,36 if second else 22,7.8 if second else 4.6,.82 if second else .48,pt]
moves={i:[move(a,False),move(c,True)] for i,h,t,et,p,b,a,c,u in rows}
entries=[dict(id=i,n=specs[i]['name'],t=t[0],types=t,rank=0 if p[-1]=='R' else 1,hp=p[0],atk=p[1],sp=p[2],c=350 if p[-1]=='R' else 700) for i,h,t,et,p,b,a,c,u in rows]
g=read(pa('game.html'))
g=insert(g,'const profiles={',prefix(profiles))
g=repl(g,'old.ids.length!==65','old.ids.length!==72')
g=insert(g,'const data=[',','.join(map(J,entries))+',')
g=insert(g,'const tacticalMoves={',prefix(moves))
g=insert(g,'const dexSupreme421=Object.freeze({',prefix(ult))
g=insert(g,'const V202_IDS=new Set([',','.join(map(str,ids))+',')
g=insert(g,'const V213_SHINY=new Set([',','.join(str(i) for i in ids if specs[i]['shiny'])+',')
g=insert(g,'const loaders=['," ...("+J(ids)+".map(id=>[id,()=>import('./battle/final-models-v323.mjs?v=660000').then(m=>m.loadFinal(id))])),")
g=g.replace('roster-v316.js?v=530100','roster-v316.js?v=660000').replace('final-models-v323.mjs?v=463002','final-models-v323.mjs?v=660000').replace("u.searchParams.set('v','620100')","u.searchParams.set('v','660000')").replace('offline-v593.mjs?v=620100','offline-v593.mjs?v=660000')
write(pa('game.html'),g)
edit(pa('battle/roster-v316.js'),lambda s:insert(s,'const models=Object.freeze([\n','\n'.join('Object.freeze('+J(dict(id=i,shiny=specs[i]['shiny'],kind=specs[i]['kind'],rank=profiles[i][-1]))+'),' for i in ids)+'\n'))
edit(pa('battle/final-models-v323.mjs'),lambda s:insert(s,'const specs=Object.freeze({\n',prefix(specs)+'\n').replace('[479,151,887,384,478,93,82,149,200,637,333]','[669,334,479,151,887,384,478,93,82,149,200,637,333]').replace("hosted-models-v592.mjs'","hosted-models-v592.mjs?v=660000'"))
edit(pa('battle/balance-v338.mjs'),lambda s:insert(s,'export const PROFILES338=Object.freeze({',prefix(profiles)))
edit(pa('battle/size-v405.mjs'),lambda s:insert(s,'export const dexDecimetres405=Object.freeze({',prefix({r[0]:r[1] for r in rows})))
teamlines=[]
for i,h,t,et,p,b,a,c,u in rows:
    attacks=[[a[0],a[2]],[c[0],c[2]],['Proteção','normal'],u[:2]]
    teamlines.append('D('+','.join([str(i),J(specs[i]['name']),J(et),J(b),'[16,16,16,16]',"''",J(attacks)])+'),')
edit(pa('battle/teams-v27.mjs'),lambda s:insert(s,'export const roster=[\n','\n'.join(teamlines)+'\n').replace("p.id===68&&i===0?'rush':kind","[68,185,334,172,704,453].includes(p.id)&&i===0?'rush':kind"))
edit(pa('battle/hosted-models-v592.mjs'),lambda s:s.replace('===63','===70'))
edit(pa('battle/engine-v201.mjs'),lambda s:insert(s,'const ultimate332=Object.freeze({',prefix(ult)).replace("version:'62.0.1'","version:'66.0.0'"))
for n in ['battle/engine-v201.mjs','battle/renderer-v37.mjs','battle/rig-v30.mjs','battle/index.html']:
    def revisions(s):
        for name in ['roster-v316.js','final-models-v323.mjs','teams-v27.mjs','balance-v338.mjs','size-v405.mjs','engine-v201.mjs','renderer-v37.mjs','rig-v30.mjs']:
            s=re.sub(re.escape(name)+r'\?v=\d+[a-z]*',name+'?v=660000',s)
        return s
    edit(pa(n),revisions)
# Server's existing 63 models continue to use their original verified release.
addon_code=r"""
    addon=pathlib.Path(tmp)/'Arena-66.0.0-modelos-servidor.zip'
    if len(sys.argv)>1: shutil.copyfile(pathlib.Path(sys.argv[1])/addon.name,addon)
    else: subprocess.run(['curl','-fLsS','--retry','3','--connect-timeout','20','--max-time','300','-o',str(addon),'https://github.com/jpoliveira7/FireRed-Frontier/releases/download/arena-models-66.0.0/'+addon.name],check=True)
    if digest(addon)!='ddf55220d34369275f4082c1457a2c1e4077529178e3e110b99bd5103c8506e3': raise ValueError('Addon ZIP hash mismatch')
    with zipfile.ZipFile(addon) as z:
        extra=json.loads(z.read('asset-manifest-addon.json'))
        expected={'669','185','334','172','704','453','192'}
        if extra['app']!='pokemon-arena' or extra['modelCount']!=7 or set(extra['models'])!=expected: raise ValueError('Invalid addon manifest')
        for id,spec in extra['models'].items():
            if id in models: raise ValueError('Duplicate addon id '+id)
            entry=z.getinfo('pokemon-arena/models/'+id+'.glb')
            if entry.file_size!=spec['bytes'] or entry.file_size>40*1024*1024: raise ValueError('Invalid addon size '+id)
            p=stage/(id+'.glb'); p.write_bytes(z.read(entry))
            with p.open('rb') as f: magic,version,size=struct.unpack('<4sII',f.read(12))
            if magic!=b'glTF' or version!=2 or size!=p.stat().st_size or digest(p)!=spec['sha256']: raise ValueError('Invalid addon GLB '+id)
            models[id]=spec
    manifest['modelCount']=len(models)
    if len(models)!=70: raise ValueError('Incomplete expanded roster')
    (stage/'asset-manifest.json').write_text(json.dumps(manifest),encoding='utf-8')
"""
edit('scripts/arena-hosted-models.py',lambda s:repl(s,'    OUT.mkdir(parents=True,exist_ok=True)',addon_code+'    OUT.mkdir(parents=True,exist_ok=True)').replace('63 verified hosted GLBs','70 verified hosted GLBs'))
edit(pa('sw.js'),lambda s:s.replace('roster-v316.js?v=530100','roster-v316.js?v=660000').replace("'530100'","'660000'").replace('>620100','>660000'))
edit('qa/arena-roster-v6202.test.mjs',lambda s:s.replace('65 approved models','72 approved models').replace('roster.length,65','roster.length,72').replace('.size,65','.size,72').replace('Object.keys(specs).length,51','Object.keys(specs).length,58'))
# Retain the existing mobile combat test mechanism, exercise each actual model.
s=read('qa/arena-mobile-smoke.mjs')
cases=[dict(name='iphone15-'+specs[i]['kind'],width=393,height=852,ids=[i,25],auto=False,shiny=False,playerShiny=specs[i]['shiny']) for i in ids]
s,n=re.subn(r'const cases=\[[\s\S]*?\];','const cases='+J(cases)+';',s,count=1)
assert n==1
s=repl(s,'shiny:enemy&&cfg.shiny','shiny:enemy?cfg.shiny:cfg.playerShiny')
write('qa/arena-new-fighters-v66-smoke.mjs',s)
# Offline dependencies must match the candidate bytes, not older release metadata.
o=read(pa('offline-v593.mjs')).replace('===63','===70').replace("REL='62.0.1'","REL='66.0.0'")
m=re.search(r'const FILES=(.*);',o)
items=json.loads(m[1]); names={x[0] for x in items}
names.update(['story/adventure-energy-v63.mjs','daily/index.html','daily/daily-v64.mjs'])
out=[]
for n in sorted(names):
    p=P/n
    if not p.is_file(): raise ValueError('Missing offline asset '+n)
    b=p.read_bytes()
    out.append([n,len(b),hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()])
o=o[:m.start()]+'const FILES='+J(out)+';'+o[m.end():]
write(pa('offline-v593.mjs'),o)
# This also synchronizes game hash, index, sw, version.json and runs syntax checks.
subprocess.run(['node','scripts/arena-release.mjs','--write','66.0.0'],cwd=root,check=True)
print('Arena 66: seven model routes, roster, battle profiles, offline and release synchronized')
