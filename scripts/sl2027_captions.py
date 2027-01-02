import json
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D='/tmp/claude-0/s/365252558276/scratchpad/'
SER=ImageFont.truetype(D+'fonts/InstrumentSerif-Regular.ttf',150); SERI=ImageFont.truetype(D+'fonts/InstrumentSerif-Italic.ttf',150)
SERI2=ImageFont.truetype(D+'fonts/InstrumentSerif-Italic.ttf',96); SERIC=ImageFont.truetype(D+'fonts/InstrumentSerif-Italic.ttf',92)
PB='/home/user/Reels-factory/public/fonts/Pretendard-Bold.woff2'; CAPF=ImageFont.truetype(PB,34); SUB=ImageFont.truetype(PB,50); KRF=ImageFont.truetype('/home/user/Reels-factory/public/fonts/Pretendard-Medium.woff2',34); KRH=ImageFont.truetype('/home/user/Reels-factory/public/fonts/Pretendard-Medium.woff2',32)
CREAM=(246,240,230,255)
def shadow(layer,r=7,a=170,dy=3):
    al=layer.split()[3]; sh=Image.new('RGBA',layer.size,(0,0,0,0)); sh.putalpha(al.point(lambda v:v*a//255))
    sh=sh.transform(sh.size,Image.AFFINE,(1,0,0,0,1,-dy)).filter(ImageFilter.GaussianBlur(r))
    return Image.alpha_composite(sh,layer)
def spaced(d,x,y,t,f,fill,sp):
    for ch in t: d.text((x,y),ch,font=f,fill=fill); x+=d.textlength(ch,font=f)+sp
def spw(d,t,f,sp): return sum(d.textlength(c,font=f)+sp for c in t)-sp
# header
H=Image.new('RGBA',(1080,1920),(0,0,0,0)); d=ImageDraw.Draw(H)
t="WHAT'S NEXT FOR"; w=spw(d,t,CAPF,5); spaced(d,(1080-w)/2,262,t,CAPF,CREAM,5)
a,b="Soaming ","Lab"; wa=d.textlength(a,font=SER); wb=d.textlength(b,font=SERI); x=(1080-wa-wb)/2
d.text((x,300),a,font=SER,fill=CREAM); d.text((x+wa,300),b,font=SERI,fill=CREAM)
t="in 2027?"; w=d.textlength(t,font=SERI2); d.text(((1080-w)/2,450),t,font=SERI2,fill=CREAM)
t='2027년, 소밍랩은 어떤 모습일까?'; w=d.textlength(t,font=KRH); d.text(((1080-w)/2,568),t,font=KRH,fill=CREAM)
H=shadow(H,8,150)
lg=Image.open('/home/user/Reels-factory/public/brand/logo-white-full.png').convert('RGBA'); lg=lg.resize((347,round(lg.height*347/lg.width))); H.alpha_composite(lg,((1080-347)//2,1610))
H.save(D+'sl/header.png')
def wrapk(t,f,d,maxw=900):
    out=['']
    for w in t.split(' '):
        c=(out[-1]+' '+w).strip()
        if d.textlength(c,font=f)>maxw and out[-1]: out.append(w)
        else: out[-1]=c
    if len(out)==2 and len(out[1])<len(out[0])//3:
        ws=t.split(' '); best=min(range(1,len(ws)),key=lambda i:abs(d.textlength(' '.join(ws[:i]),font=f)-d.textlength(' '.join(ws[i:]),font=f))); out=[' '.join(ws[:best]),' '.join(ws[best:])]
    return [x for x in out if x]
def cap(lines,kr,serif=False,out=None):
    im=Image.new('RGBA',(1080,1920),(0,0,0,0)); d=ImageDraw.Draw(im)
    f=SERIC if serif else SUB; lh=96 if serif else 64
    kl=wrapk(kr,KRF,d) if kr else []
    total=len(lines)*lh+(18+len(kl)*48 if kl else 0); y=1300-total//2
    for l in lines:
        w=d.textlength(l,font=f); d.text(((1080-w)/2,y),l,font=f,fill=CREAM if serif else 'white'); y+=lh
    y+=18
    for l in kl:
        w=d.textlength(l,font=KRF); d.text(((1080-w)/2,y),l,font=KRF,fill=(255,255,255,235)); y+=48
    im=shadow(im,6,200,3); im.save(out); return y
H_='H'
S=json.load(open(D+'sl_chunks.json'))
items=[]
for s,e,k,cs,ks in S:
    tot=sum(len(c) for c in cs); a=s
    for i,c in enumerate(cs):
        b=e if i==len(cs)-1 else a+(e-s)*len(c)/tot
        items.append((round(a,2),round(b,2),k==H_,c.split('/'),ks[i])); a=b
mx=0
for i,(a,b,ser,ls,kr) in enumerate(items): mx=max(mx,cap(ls,kr,ser,D+f'sl/c{i:02d}.png'))
print('bottom',mx)
json.dump([(a,b) for a,b,_,_,_ in items],open(D+'sl/times.json','w'))
print(len(items))
