"""Encode the supplied recording for the game's record channel."""
from pathlib import Path
import sys, hashlib, json
base=Path(__file__).resolve().parent
sys.path.insert(0,str(base/'audio-tools'))
import numpy as np
import soundfile as sf
song=Path(sys.argv[1])
track,rate=sf.read(song,dtype='float32',always_2d=True)
assert rate==48000 and track.shape[1]==2 and abs(len(track)/rate-166.965)<.1
folder=base/'audio'
folder.mkdir(exist_ok=True)
mix=track*(0.70/np.abs(track).max())
info={}
battle,r=sf.read(sys.argv[2],dtype='float32',always_2d=True)
assert r==rate and battle.shape[1]==2 and abs(len(battle)/rate-187.579)<.1
battle*=0.72/np.abs(battle).max()
club,r=sf.read(sys.argv[3],dtype='float32',always_2d=True)
assert r==rate and club.shape[1]==2 and abs(len(club)/rate-150.588)<.1
club*=0.68/np.abs(club).max()
for name,pcm in [('theme',mix),('arrival',mix[int(15.08*rate):int(29.82*rate)].copy()),('love_me',battle),('boss',battle[round(16.26*rate):round(36.21*rate)].copy()),('corona',club)]:
 if name in ('arrival','boss'):
  attack,release=(.38,1.65) if name=='arrival' else (.12,.65)
  for segment,n in [(pcm,round(attack*rate)),(pcm[::-1],round(release*rate))]:
   segment[:n]*=np.sin(np.linspace(0,np.pi/2,n))[:,None]**2
 file=folder/(name+'.ogg')
 with sf.SoundFile(file,'w',rate,2,format='OGG',subtype='VORBIS',compression_level=.48) as encoder:
  for start in range(0,len(pcm),4096):encoder.write(pcm[start:start+4096])
 data,r=sf.read(file,dtype='float32',always_2d=True)
 assert data.shape==pcm.shape and r==rate and np.isfinite(data).all()
 peak=float(np.abs(data).max())
 snr=float(10*np.log10(np.mean(pcm**2)/np.mean((pcm-data)**2)))
 assert peak<.98 and snr>15
 info[name]={'duration':round(len(data)/rate,4),'sampleRate':r,'channels':data.shape[1],'codec':sf.info(file).subtype,'peak':round(peak,3),'snrDb':round(snr,1),'sha256':hashlib.sha256(file.read_bytes()).hexdigest()}
print(info)
(folder/'audio.json').write_text(json.dumps(info,indent=2))
