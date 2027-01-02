import sys,json,subprocess; sys.path.insert(0,'/tmp/claude-0/s/365252558276/scratchpad')
from tall import *
from PIL import Image
exec(open(D+'sl27d.py').read().split('# title')[0])
W=(255,255,255,255)
T=Image.new('RGBA',(1080,1920),(0,0,0,0)); y=250
for t,s in [("Wellness isn't",150),("just a workout.",150)]:
    im=line(t,s,'Bold',W,track=-0.01); bb=im.getbbox(); im=im.crop((0,bb[1],im.width,bb[3])); place(T,im,y); y+=im.height+26
k=line("웰니스는 운동만이 아니에요",50,'Medium'); bb=k.getbbox(); k=k.crop((0,bb[1],k.width,bb[3])); place(T,k,y+16); print('title bottom',y+16+k.height)
shadow(T,170,7).save(D+'sl/hookT.png')
