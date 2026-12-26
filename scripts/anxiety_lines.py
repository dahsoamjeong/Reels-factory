from PIL import Image, ImageDraw, ImageFont
import json,sys
F='BlackHan.ttf'; MINT='#7DF2C2'; SQ=0.72   # 가로로 좁히기
lg=Image.open('/home/user/Reels-factory/public/brand/logo-white-full.png').convert('RGBA'); lg=lg.resize((347,round(lg.height*347/lg.width)))
def tall(t,size,fill,sw):
    f=ImageFont.truetype(F,size); d0=ImageDraw.Draw(Image.new('RGBA',(1,1))); b=d0.textbbox((0,0),t,font=f,stroke_width=sw)
    im=Image.new('RGBA',(b[2]-b[0]+4,b[3]-b[1]+4),(0,0,0,0))
    ImageDraw.Draw(im).text((2-b[0],2-b[1]),t,font=f,fill=fill,stroke_width=sw,stroke_fill='black')
    return im.resize((round(im.width*SQ),im.height),Image.LANCZOS)
def fitrows(texts,size,maxw,sw,fills):
    while True:
        rows=[tall(t,size,c,sw) for t,c in zip(texts,fills)]
        if max(r.width for r in rows)<=maxw: return rows
        size-=4
def scene(rows,y0,gap,out):
    im=Image.new('RGBA',(1080,1920),(0,0,0,0)); y=y0
    for r in rows: im.alpha_composite(r,((1080-r.width)//2,y)); y+=r.height+gap
    im.alpha_composite(lg,((1080-347)//2,1610)); im.save(out); return y
print('title',scene(fitrows(['불안은','(없으세요?)'],250,960,5,['white',MINT]),740,0,'anx/s00.png'))
lines=[['"다솜님, 불안은 없으세요?"'],['"사명감으로 시작한 일이라'],['확신이 있어서','지금은 불안이 없습니다."'],['물론 흔들릴 때도 있다'],['현실적인 어려움이','없는 것도 아니다'],
['그래도 감당할 만한 어려움은','미래의 강의 소스가 되고'],['헤쳐나간 경험은','결국 나를 성장시킨다'],['하나님이 이뤄가신다'],['기세와 에너지로 나아간다']]
dur=[3.2]
for i,ls in enumerate(lines,1):
    n=sum(len(t) for t in ls); dur.append(round(max(2.0,0.13*n+0.6),2)); print(i,scene(fitrows(ls,88,860,3,['white']*len(ls)),880,6,f'anx/s{i:02d}.png'))

json.dump(dur,open('anx/dur.json','w')); print(dur,sum(dur))
