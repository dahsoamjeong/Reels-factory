import sys,json,subprocess; sys.path.insert(0,'/tmp/claude-0/s/365252558276/scratchpad')
from tall import *
from PIL import Image
W=(255,255,255,255)
# title
T=Image.new('RGBA',(1080,1920),(0,0,0,0)); y=228
for t,s in [("What's Next for",112),("Soaming Lab",130),("in 2027?",130)]:
    im=line(t,s,'Bold',W,track=-0.01); bb=im.getbbox(); place(T,im.crop((0,bb[1],im.width,bb[3])),y); y+=bb[3]-bb[1]+26
k=line("2027년, 소밍랩은 어떤 모습일까?",44,'Medium'); bb=k.getbbox(); place(T,k.crop((0,bb[1],k.width,bb[3])),y+14)
shadow(T,170,7).save(D+'sl/tallT_w.png')
d0=ImageDraw.Draw(Image.new('RGBA',(1,1)))
def wpx(t,size,weight):
    return line(t,size,weight).width
def fit(t,size,weight,maxw):
    out=['']
    for w in t.split(' '):
        c=(out[-1]+' '+w).strip()
        if wpx(c,size,weight)>maxw and out[-1]: out.append(w)
        else: out[-1]=c
    if len(out)>=2:
        last=(out[-2]+' '+out[-1]).split(' ')
        best=min(range(1,len(last)),key=lambda i:max(wpx(' '.join(last[:i]),size,weight),wpx(' '.join(last[i:]),size,weight)))
        cand=[' '.join(last[:best]),' '.join(last[best:])]
        if all(wpx(x,size,weight)<=maxw for x in cand): out=out[:-2]+cand
    return out
S=json.load(open(D+'sl_chunks.json')); items=[]
for s,e,k,cs,ks in S:
    segs=[]
    for c,kr in zip(cs,ks):
        sz=118 if k=='H' else 96
        for l in fit(c.replace('/',' '),sz,'Bold' if k=='H' else 'Medium',900): segs.append((l,kr))
    tot=sum(len(l) for l,_ in segs); a=s
    for i,(l,kr) in enumerate(segs):
        b=e if i==len(segs)-1 else a+(e-s)*len(l)/tot
        items.append((round(a,2),round(b,2),k=='H',l,kr)); a=b
for i,(a,b,h,l,kr) in enumerate(items):
    C=Image.new('RGBA',(1080,1920),(0,0,0,0))
    im=line(l,118 if h else 96,'Bold' if h else 'Medium'); bb=im.getbbox(); im=im.crop((0,bb[1],im.width,bb[3]))
    y=1270-im.height; place(C,im,y); y=1270+30
    if kr:
        for kl in fit(kr,46,'Medium',880):
            km=line(kl,46,'Medium'); kb=km.getbbox(); km=km.crop((0,kb[1],km.width,kb[3])); place(C,km,y); y+=km.height+16
    shadow(C,160,6).save(D+f'sl/w{i:02d}.png')
TEND=6.3; n=len(items)
cmd=['ffmpeg','-v','error','-y','-i','/home/user/Reels-factory/public/words-sl27.mp4','-i',D+'sl/base_b.png','-i',D+'sl/tshade.png','-i',D+'sl/tallT_w.png','-i',D+'sl/logo_top.png']
for i in range(n): cmd+=['-i',D+f'sl/w{i:02d}.png']
fc=f"[0:v][1:v]overlay[w];[2:v][3:v]overlay,fade=t=out:st={TEND-0.5}:d=0.5:alpha=1[tt];[w][tt]overlay=enable='lte(t,{TEND})'[v0];"
for i,(a,b,*_) in enumerate(items): fc+=f"[v{i}][{i+5}:v]overlay=enable='between(t,{a},{b-0.01:.2f})'[v{i+1}];"
fc+=f"[v{n}][4:v]overlay=enable='gt(t,{TEND})'[out]"
cmd+=['-filter_complex',fc,'-map','[out]','-map','0:a','-c:v','libx264','-crf','19','-preset','veryfast','-threads','4','-c:a','copy','/home/user/Reels-factory/out/soaminglab-2027.mp4']
subprocess.run(cmd,check=True); print('rendered',n)
