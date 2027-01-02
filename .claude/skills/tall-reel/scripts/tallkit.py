"""SOAMING LAB 'tall white' style kit: thin & tall Pretendard (squeezed 0.66), white only, soft shadow."""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../../..'))
F=ROOT+'/public/fonts/'; LOGO=ROOT+'/public/brand/logo-white-full.png'
SQ=0.66; WHITE=(255,255,255,255)
def line(t,size,weight='Medium',fill=WHITE,track=0.0):
    f=ImageFont.truetype(F+f'Pretendard-{weight}.woff2',size); d=ImageDraw.Draw(Image.new('RGBA',(1,1))); sp=size*track
    x=30; pos=[]
    for c in t: pos.append(x); x+=d.textlength(c,font=f)+sp
    im=Image.new('RGBA',(int(x+30),int(size*1.6)),(0,0,0,0)); dd=ImageDraw.Draw(im)
    for i,c in enumerate(t): dd.text((pos[i],size*0.2),c,font=f,fill=fill)
    im=im.resize((max(1,int(im.width*SQ)),im.height),Image.LANCZOS)
    bb=im.getbbox(); return im.crop((0,bb[1],im.width,bb[3])) if bb else im
def place(c,img,y): c.alpha_composite(img,((1080-img.width)//2,int(y)))
def shadow(l,a=165,r=7):
    al=l.split()[3]; sh=Image.new('RGBA',l.size,(0,0,0,0)); sh.putalpha(al.point(lambda v:v*a//255))
    return Image.alpha_composite(sh.filter(ImageFilter.GaussianBlur(r)),l)
def fit(t,size,weight,maxw):
    W=lambda s:line(s,size,weight).width
    out=['']
    for w in t.split(' '):
        c=(out[-1]+' '+w).strip()
        if W(c)>maxw and out[-1]: out.append(w)
        else: out[-1]=c
    if len(out)>=2:
        last=(out[-2]+' '+out[-1]).split(' ')
        b=min(range(1,len(last)),key=lambda i:max(W(' '.join(last[:i])),W(' '.join(last[i:]))))
        cand=[' '.join(last[:b]),' '.join(last[b:])]
        if all(W(x)<=maxw for x in cand): out=out[:-2]+cand
    return out
def grad(alpha):
    m=np.zeros((1920,1080,4),np.uint8); m[...,3]=(np.clip(alpha,0,1)[:,None]*np.ones((1,1080))*255).astype(np.uint8); return Image.fromarray(m)
Y=np.arange(1920,dtype=np.float32)
def title_img(rows,kr=None,top=236,label=None):
    """rows: [[text,size],...]; gap 22 after big rows (>=100), 30 after small. Korean line 12px below. Returns (img,bottom)."""
    T=Image.new('RGBA',(1080,1920),(0,0,0,0)); y=top
    if label:
        p=line(label,44,'Bold',track=0.12); place(T,p,y); y+=p.height+28
    bottom=y
    for i,(t,s) in enumerate(rows):
        if i: y+=22 if rows[i-1][1]>=100 else 30
        im=line(t,s,'Bold',track=-0.01); place(T,im,y); y+=im.height; bottom=y
    if kr:
        k=line(kr,48,'Medium'); place(T,k,y+12); bottom=y+12+k.height
    return T,bottom
def logo(width):
    lg=Image.open(LOGO).convert('RGBA'); lg=lg.crop(lg.getbbox()); return lg.resize((width,round(lg.height*width/lg.width)),Image.LANCZOS)

import re as _re
def phrase_lines(t,size,weight,maxw):
    """Break at commas/periods first, then by width; merge short clauses that fit together."""
    W=lambda x:line(x,size,weight).width
    parts=[x.strip() for x in _re.split(r'(?<=[,.;?!])\s+',t) if x.strip()]
    out=[]
    for p in parts:
        if W(p)>maxw: out+=fit(p,size,weight,maxw)
        elif out and W(out[-1]+' '+p)<=maxw and not out[-1].endswith(('.','?','!')) and len(p)<14: out[-1]+=' '+p
        else: out.append(p)
    return out
