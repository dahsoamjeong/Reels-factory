import json, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D='/tmp/claude-0/s/365252558276/scratchpad/'
F='/home/user/Reels-factory/public/fonts/'
EN=ImageFont.truetype(F+'Pretendard-Bold.woff2',64); KR=ImageFont.truetype(F+'Pretendard-SemiBold.woff2' if __import__('os').path.exists(F+'Pretendard-SemiBold.woff2') else F+'Pretendard-Medium.woff2',36)
SERIC=ImageFont.truetype(D+'fonts/InstrumentSerif-Italic.ttf',100)
d0=ImageDraw.Draw(Image.new('RGBA',(1,1)))
def fit(t,f,maxw):
    out=['']
    for w in t.split(' '):
        c=(out[-1]+' '+w).strip()
        if d0.textlength(c,font=f)>maxw and out[-1]: out.append(w)
        else: out[-1]=c
    # balance
    if len(out)>=2:
        ws=t.split(' '); n=len(out)
        # greedy is fine; rebalance last two
        a=' '.join(out[:-2]); last=(out[-2]+' '+out[-1]).split(' ')
        best=min(range(1,len(last)),key=lambda i:max(d0.textlength(' '.join(last[:i]),font=f),d0.textlength(' '.join(last[i:]),font=f)))
        cand=[' '.join(last[:best]),' '.join(last[best:])]
        if all(d0.textlength(x,font=f)<=maxw for x in cand): out=out[:-2]+cand
    return out
def shadow(layer,r=6,a=210,dy=3):
    al=layer.split()[3]; sh=Image.new('RGBA',layer.size,(0,0,0,0)); sh.putalpha(al.point(lambda v:v*a//255))
    sh=sh.transform(sh.size,Image.AFFINE,(1,0,0,0,1,-dy)).filter(ImageFilter.GaussianBlur(r)); return Image.alpha_composite(sh,layer)
def card(en,kr,serif,out):
    im=Image.new('RGBA',(1080,1920),(0,0,0,0)); d=ImageDraw.Draw(im)
    f=SERIC if serif else EN
    w=d.textlength(en,font=f); y=1230 if not serif else 1215
    d.text(((1080-w)/2,y),en,font=f,fill='white')
    if kr:
        for i,l in enumerate(fit(kr,KR,880)):
            w=d.textlength(l,font=KR); d.text(((1080-w)/2,1330+i*50),l,font=KR,fill=(255,255,255,240))
    shadow(im).save(out)
S=json.load(open(D+'sl_chunks.json'))
items=[]
for s,e,k,cs,ks in S:
    segs=[]
    for c,kr in zip(cs,ks):
        f=SERIC if k=='H' else EN
        for l in fit(c.replace('/',' '),f,900): segs.append((l,kr))
    tot=sum(len(l) for l,_ in segs); a=s
    for i,(l,kr) in enumerate(segs):
        b=e if i==len(segs)-1 else a+(e-s)*len(l)/tot
        items.append((round(a,2),round(b,2),k=='H',l,kr)); a=b
import glob,os
for p in glob.glob(D+'sl/d*.png'): os.remove(p)
for i,(a,b,h,l,kr) in enumerate(items): card(l,kr,h,D+f'sl/d{i:02d}.png')
json.dump([(a,b,l) for a,b,_,l,_ in items],open(D+'sl/times2.json','w'),ensure_ascii=False)
print(len(items)); [print(a,b,l) for a,b,_,l,_ in items[:12]]
