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
