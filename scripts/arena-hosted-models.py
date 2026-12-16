#!/usr/bin/env python3
import hashlib,json,pathlib,re,struct,subprocess,tempfile,zipfile,sys,shutil
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'pokemon-arena'/'models'
URL='https://github.com/jpoliveira7/FireRed-Frontier/releases/download/arena-models-59.2.0/'
HASHES=['950dab9ddff2637688d6fb3d55c1559ecc9aadda33edaf8535c0089d9a8e56b5','d6fafa48af99e8301b6272e1a5152f498dc2c7acb2a4e826d39c5f9a4792699e','1230ea138278e15cf01dcb0b0cd2e834bd129fb809859c8a9970dc0c8f5941a7','70e78da89e058f8e752089d9a930eb80c2e972859f5edb9be6e43d57d26980cf','471e501298ed1d2c448ee45478dd1c688356b16470b0f48989bc129e499b04f4','3ebe57c300721e47dda21b3b77830b565408ae04ac46c383ea67ac2fea6d48cd']
def digest(path):
    with open(path,'rb') as f:
        h=hashlib.sha256()
        for b in iter(lambda:f.read(1024*1024),b''): h.update(b)
        return h.hexdigest()
with tempfile.TemporaryDirectory() as tmp:
    stage=pathlib.Path(tmp)/'models'; stage.mkdir()
    for i,sha in enumerate(HASHES,1):
        name=f'Arena-59.2-Servidor-{i:02}.zip'; p=pathlib.Path(tmp)/name
        if len(sys.argv)>1: shutil.copyfile(pathlib.Path(sys.argv[1])/name,p)
        else: subprocess.run(['curl','-fLsS','--retry','3','--connect-timeout','20','--max-time','300','-o',str(p),URL+name],check=True)
        if digest(p)!=sha: raise ValueError('ZIP hash mismatch: '+name)
        with zipfile.ZipFile(p) as z:
            for entry in z.infolist():
                match=re.fullmatch(r'pokemon-arena/models/(\d+\.glb|asset-manifest\.json)',entry.filename)
                if not match:
                    if entry.filename=='LEIA-ME.txt': continue
                    raise ValueError('Unexpected ZIP entry: '+entry.filename)
                target=stage/match[1]
                if target.exists() or entry.file_size>40*1024*1024: raise ValueError('Unexpected entry size or duplicate')
                target.write_bytes(z.read(entry))
        p.unlink()
    manifest=json.loads((stage/'asset-manifest.json').read_text())
    models=manifest['models']
    if manifest['app']!='pokemon-arena' or len(models)!=63 or manifest['modelCount']!=63: raise ValueError('Incomplete manifest')
    if {p.stem for p in stage.glob('*.glb')}!=set(models): raise ValueError('Missing or extra model')
    for id,spec in models.items():
        p=stage/(id+'.glb')
        with p.open('rb') as f: magic,version,size=struct.unpack('<4sII',f.read(12))
        if magic!=b'glTF' or version!=2 or size!=spec['bytes'] or size!=p.stat().st_size or digest(p)!=spec['sha256']: raise ValueError('Invalid GLB '+id)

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
    OUT.mkdir(parents=True,exist_ok=True)
    for p in stage.iterdir(): shutil.copyfile(p,OUT/p.name)
    print('70 verified hosted GLBs + built-in Machamp; Ditto excluded.')

# Nightfall HD: preserve the verified original in git; enhance only the published copy.
def enhance_nightfall():
    with tempfile.TemporaryDirectory() as tmp:
        try:
            from PIL import Image, ImageFilter, ImageEnhance
        except ImportError:
            subprocess.run([sys.executable,'-m','pip','install','--disable-pip-version-check','--no-input','--target',tmp,'Pillow==11.3.0'],check=True)
            sys.path.insert(0,tmp)
            from PIL import Image, ImageFilter, ImageEnhance
        p=ROOT/'pokemon-arena'/'trainer-charmander.webp'
        with Image.open(p) as original:
            im=original.convert('RGB')
            w,h=im.size
        if w>=2160:
            return
        im=Image.blend(im,im.filter(ImageFilter.MedianFilter(3)),0.16)
        im=im.resize((w*2,h*2),Image.Resampling.LANCZOS)
        im=im.filter(ImageFilter.UnsharpMask(radius=1.6,percent=95,threshold=3))
        im=ImageEnhance.Contrast(im).enhance(1.035)
        im=ImageEnhance.Color(im).enhance(1.025)
        out=p.with_suffix('.hd.tmp')
        for q in (92,88,84):
            im.save(out,format='WEBP',quality=q,method=6)
            if out.stat().st_size<=1500000:
                break
        with Image.open(out) as check:
            assert check.size==(w*2,h*2) and check.format=='WEBP'
            check.verify()
        out.replace(p)
        print(f'Nightfall HD verified: {w*2}x{h*2}, {p.stat().st_size} bytes')
enhance_nightfall()

# Generate the offline catalog from the actual deployed bytes after image processing.
ARENA=ROOT/'pokemon-arena'
legacy=["arena-icon-mewtwo-pikachu-180.png","arena-icon-v2-192.png","arena-icon-v2-512.png","battle/adaptive-motion-v260.mjs","battle/advanced-ai-v412.mjs","battle/anatomical-motion-v290.mjs","battle/anatomy-v205.mjs","battle/animation-engine-v607.mjs","battle/arena-atmosphere-v393.mjs","battle/arena-life-v62.mjs","battle/audio-v34.mjs","battle/balance-v338.mjs","battle/batch-v6083.mjs","battle/battle-perfection-v255.mjs","battle/beach-v395.mjs","battle/camera-v36.mjs","battle/cards-v35.css","battle/cards-v35.mjs","battle/charizard-native-v313.mjs","battle/charmander-native-v315.mjs","battle/choreography-v6082.mjs","battle/cinematic-impact-v254.mjs","battle/cinematic-stage-v214.mjs","battle/cinematic-strikes-v4258.mjs","battle/cinematic-v270.mjs","battle/cinematic-v430.mjs","battle/combat-balance-v606.mjs","battle/combat-motion-v440.mjs","battle/combos-v413.mjs","battle/contact-budget-v394.mjs","battle/depth-v6087.mjs","battle/difficulty-v36.mjs","battle/ditto-native-v3110.mjs","battle/dratini-native-v319.mjs","battle/dynamic-battle-v253.mjs","battle/eevee-native-v318.mjs","battle/effects-v36.mjs","battle/element-stage-v608.mjs","battle/engine-v201.mjs","battle/entry-v428.mjs","battle/equipment-v337.mjs","battle/face-v30.mjs","battle/final-models-v323.mjs","battle/fluid-v346.mjs","battle/forest-materials-v32.mjs","battle/forest-v37.mjs","battle/frame-gate-v324.mjs","battle/glb-optimize-v3119.mjs","battle/hosted-models-v592.mjs","battle/hud-v19.css","battle/hud-v26.css","battle/hud-v271.css","battle/hud35.css","battle/impact-v408.mjs","battle/impact-v429.mjs","battle/impact-v6084.mjs","battle/index.html","battle/intelligent-combat-v252.mjs","battle/kabuto-motion-v2591.mjs","battle/landmarks-v6085.mjs","battle/larvitar-native-v3113.mjs","battle/lighting-v6087.mjs","battle/living-motion-v216.mjs","battle/living-world-v490.mjs","battle/lucario-native-v3118.mjs","battle/machamp-choreography-v300.mjs","battle/machamp-run-clip-v310.mjs","battle/marill-native-v317.mjs","battle/mewtwo-native-v314.mjs","battle/mimikyu-native-v3120.mjs","battle/model-audit-v260.mjs","battle/model-pack-v3117.mjs","battle/model-sources-v2611.mjs","battle/motion-v30.mjs","battle/moves-v407.mjs","battle/native-combat-v310.mjs","battle/native-models-v310.mjs","battle/native-pikachu-v29.mjs","battle/native-selection-v6086.mjs","battle/opponent-v36.mjs","battle/pachirisu-native-v3114.mjs","battle/performance-v22.mjs","battle/pikachu-native-v351.mjs","battle/pikachu-stadium-v311.mjs","battle/pose-transition-v391.mjs","battle/presentation-v21.css","battle/presentation-v29.mjs","battle/projectile-v62.mjs","battle/ranked-v339.mjs","battle/reflections-v6087.mjs","battle/renderer-v37.mjs","battle/ribbons-v6082.mjs","battle/rig-v30.mjs","battle/rival-strategy-v62.mjs","battle/roster-v316.js","battle/rules-v31.mjs","battle/scenery-v6085.mjs","battle/secondary-v6086.mjs","battle/signature-v6086.mjs","battle/signature-vfx-v272.mjs","battle/size-v405.mjs","battle/species-performance-v271.mjs","battle/stability-v261.mjs","battle/stage-v37.mjs","battle/surface-v6085.mjs","battle/synergy-v336.mjs","battle/tactics-v2182.mjs","battle/team-v20.css","battle/teams-v27.mjs","battle/terrain-v6081.mjs","battle/timing34.mjs","battle/trajectory-v427.mjs","battle/tyranitar-native-v3115.mjs","battle/ultimate-cinema-v62.mjs","battle/ultimate-v392.mjs","battle/vfx-renderer-v36.mjs","battle/view-v395.mjs","battle/vision36.mjs","battle/visual-fidelity-v274.mjs","battle/world-effects-v500.mjs","battle/world-v14.mjs","daily/daily-v64.mjs","daily/index.html","forest-223.jpg","forest-223.mp4","icon.svg","intro-mobile.mp4","intro-poster-4730.webp","manifest.webmanifest","story/adventure-energy-v63.mjs","story/content.mjs","story/index.html","story/parts-02-03.mjs","story/parts-04-05.mjs","story/parts-06-07.mjs","story/parts-08-09.mjs","studio/preview-v381.mjs","team-bridge-v20.mjs","story/portraits/oak.png","story/portraits/birch.png","story/portraits/rowan.png","story/portraits/maxie.png","story/portraits/archie.png","story/portraits/cyrus.png","story/portraits/maylene.png","story/portraits/saturn.png","story/portraits/cynthia.png","story/portraits/dawn.png","battle/hybrid-combat-v71.mjs","battle/cinematic-v715.mjs","battle/combo-v713.mjs","battle/defense-v712.mjs","battle/energy-v67.js","battle/identity-v716.mjs","battle/integration-v720.mjs","battle/rival-director-v714.mjs","battle/audio-design-v725.mjs","battle/contact-fx-v723.mjs","battle/input-v722.mjs","battle/motion-transition-v724.mjs"]
paths=set(legacy+['trainer-charmander.webp','offline-v593.mjs'])
tracked=subprocess.check_output(['git','-C',str(ROOT),'ls-files','-z','--','pokemon-arena/battle','pokemon-arena/story','pokemon-arena/daily','pokemon-arena/studio']).decode().split('\0')
for name in tracked:
    if not name: continue
    rel=pathlib.PurePosixPath(name).relative_to('pokemon-arena')
    if rel.suffix.lower() in {'.mjs','.js','.css','.html','.png','.webp','.jpg','.jpeg','.svg','.ogg','.mp3','.wav','.gif','.mp4','.json'} and not any(x in {'test','tests','__tests__','fixtures','node_modules'} for x in rel.parts) and not re.search(r'(?:^|[.-])(?:test|spec)(?:[.-]|$)',rel.name):
        paths.add(rel.as_posix())
files=[]
for name in sorted(paths):
    f=ARENA/name
    if not f.is_file(): continue
    data=f.read_bytes()
    if not data: continue
    sha=hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
    files.append([name,len(data),sha])
version=json.loads((ARENA/'version.json').read_text())['version']
(ARENA/'offline-assets.json').write_text(json.dumps({'app':'pokemon-arena','release':version,'files':files},separators=(',',':')),encoding='utf-8')
print(f'Offline catalog {version}: {len(files)} verified local files')
