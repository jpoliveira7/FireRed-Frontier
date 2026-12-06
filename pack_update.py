"""Usage: python pack_update.py 1.0.2 game.html 'Description' output.zip"""
import sys, json, hashlib, zipfile, re
from pathlib import Path
version,module,note,out=sys.argv[1:]
assert re.fullmatch(r'\d+\.\d+\.\d+',version)
files={'game.html':Path(module).read_bytes(),'manifest.json':json.dumps({'app':'firered-frontier','format':1,'version':version,'minLauncher':'1.0.0','saveSchema':1,'kind':'full-module'},indent=2).encode(),'changelog.md':note.encode()}
files['checksums.json']=json.dumps({k:hashlib.sha256(v).hexdigest() for k,v in files.items()},indent=2).encode()
with zipfile.ZipFile(out,'w',zipfile.ZIP_STORED) as z:
 for k,v in files.items(): z.writestr(k,v)
