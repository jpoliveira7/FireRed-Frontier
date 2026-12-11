import json, pathlib, subprocess, tempfile
root=pathlib.Path("pokemon-arena")
def run(*a): subprocess.run(a,check=True)
def probe(p):
 return json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(p)]))
def video(p): return next(s for s in probe(p)["streams"] if s["codec_type"]=="video")
report={}
for name in ("forest-223.jpg","forest-223.mp4"):
 p=root/name
 with tempfile.TemporaryDirectory() as d:
  q=pathlib.Path(d)/name
  before=p.stat().st_size
  if p.suffix==".jpg":
   run("ffmpeg","-v","error","-y","-i",str(p),"-frames:v","1","-q:v","3",str(q))
   assert (video(p)["width"],video(p)["height"])==(video(q)["width"],video(q)["height"])
  else:
   run("ffmpeg","-v","error","-y","-i",str(p),"-map","0:v:0","-map","0:a?","-c:v","libx264","-preset","medium","-crf","23","-pix_fmt","yuv420p","-c:a","aac","-b:a","128k","-movflags","+faststart",str(q))
   a,b=probe(p),probe(q)
   assert abs(float(a["format"]["duration"])-float(b["format"]["duration"]))<0.25
   assert (video(p)["width"],video(p)["height"])==(video(q)["width"],video(q)["height"])
   assert sum(s["codec_type"]=="audio" for s in a["streams"])==sum(s["codec_type"]=="audio" for s in b["streams"])
  run("ffmpeg","-v","error","-xerror","-i",str(q),"-f","null","-")
  if q.stat().st_size<before: p.write_bytes(q.read_bytes())
  report[name]={"before":before,"after":p.stat().st_size,"saved":before-p.stat().st_size}
print(json.dumps(report,indent=2))
pathlib.Path("docs/arena/MEDIA-38.8.0.json").write_text(json.dumps(report,indent=2)+"\n")
