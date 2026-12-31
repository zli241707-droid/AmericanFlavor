from pathlib import Path
import sys,json,hashlib
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root.parents[2]/'audio-tools'))
import soundfile as sf
import numpy as np
out=root/'audio'
meta=out/'audio.json'
data=json.loads(meta.read_text('utf8'))
dl=Path(sys.argv[1])
for cue,title,file,a,b in [
 ('intro','自我介绍',dl/'0000 - 自我介绍.mp3',.55,88.55),
 ('petty','Petty',dl/'sctemtwave - Petty.mp3',72.8,146.5),
 ('recent','近况',dl/'sctemtwave - 近况.mp3',.25,72.8),
 ('change','changeonce',dl/'sctemtwave - changeonce.mp3',.1,96.8),
 ('need','I Need U',Path(sys.argv[2])/'sctemtwave - I Need U(｡´-ω)(ω-｀｡).mp3',30.5,105.7)]:
 rate=sf.info(str(file)).samplerate
 x,_=sf.read(str(file),start=round(a*rate),stop=round(b*rate),always_2d=True,dtype='float32')
 x*=min(.65/np.abs(x).max(),.125/np.sqrt(np.mean(x*x)))
 for view,t in [(x,.24),(x[::-1],1.25)]:
  n=int(rate*t)
  view[:n]*=np.sin(np.linspace(0,np.pi/2,n))[:,None]**2
 target=out/(cue+'.ogg')
 with sf.SoundFile(str(target),'w',rate,x.shape[1],format='OGG',subtype='VORBIS',compression_level=.48) as enc:
  for i in range(0,len(x),4096):enc.write(x[i:i+4096])
 data[cue]=dict(title=title,start=a,end=b,duration=round(len(x)/rate,4),sampleRate=rate,channels=x.shape[1],codec='VORBIS',peak=round(float(np.abs(x).max()),3),sha256=hashlib.sha256(target.read_bytes()).hexdigest())
 print(cue,target.stat().st_size)
meta.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
