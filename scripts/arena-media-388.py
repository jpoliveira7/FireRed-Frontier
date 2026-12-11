import json, pathlib, subprocess, tempfile, re
root=pathlib.Path("pokemon-arena")
base="49ced6365d38926139db2e5dc5b3bf53a0cef443"
def run(*a): subprocess.run(a,check=True)
def probe(p):
 return json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(p)]))
def video(p): return next(s for s in probe(p)["streams"] if s["codec_type"]=="video")
def dimensions(p): return tuple(video(p)[k] for k in ("width","height"))
def similarity(a,b):
 c=subprocess.run(["ffmpeg","-v","info","-i",str(a),"-i",str(b),"-lavfi","[0:v]setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[a][b]ssim","-an","-f","null","-"],capture_output=True,text=True,check=True)
 m=re.findall(r"All:([0-9.]+)",c.stderr)
 return float(m[-1]) if m else 0
report={}
for name in ("forest-223.jpg","forest-223.mp4"):
 p=root/name
 with tempfile.TemporaryDirectory() as d:
  original=pathlib.Path(d)/("original-"+name)
  original.write_bytes(subprocess.check_output(["git","show",base+":pokemon-arena/"+name]))
  before=original.stat().st_size
  best=original; score=None; selected=None; attempts=[]
  if p.suffix==".jpg":
   candidates=[3]
  else:
   candidates=[23,26,28,30]
  for quality in candidates:
   q=pathlib.Path(d)/(str(quality)+"-"+name)
   if p.suffix==".jpg":
    run("ffmpeg","-v","error","-y","-i",str(original),"-frames:v","1","-q:v",str(quality),str(q))
   else:
    run("ffmpeg","-v","error","-y","-i",str(original),"-map","0:v:0","-map","0:a?","-c:v","libx264","-preset","medium","-crf",str(quality),"-pix_fmt","yuv420p","-c:a","aac","-b:a","128k","-movflags","+faststart",str(q))
    a,b=probe(original),probe(q)
    assert abs(float(a["format"]["duration"])-float(b["format"]["duration"]))<0.25
    assert sum(s["codec_type"]=="audio" for s in a["streams"])==sum(s["codec_type"]=="audio" for s in b["streams"])
   assert dimensions(original)==dimensions(q)
   run("ffmpeg","-v","error","-xerror","-i",str(q),"-f","null","-")
   if q.stat().st_size>=before:
    attempts.append({"quality":quality,"bytes":q.stat().st_size,"accepted":False,"reason":"not smaller"})
    continue
   s=similarity(original,q)
   threshold=.97
   attempts.append({"quality":quality,"bytes":q.stat().st_size,"ssim":s,"accepted":s>=threshold})
   if s>=threshold:
    best=q; score=s; selected=quality; break
  p.write_bytes(best.read_bytes())
  report[name]={"before":before,"after":p.stat().st_size,"saved":before-p.stat().st_size,"ssim":score,"quality":selected,"attempts":attempts}
print(json.dumps(report,indent=2))
pathlib.Path("docs/arena/MEDIA-38.8.0.json").write_text(json.dumps(report,indent=2)+"\n")
