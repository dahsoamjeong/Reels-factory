from PIL import Image, ImageDraw, ImageFont, ImageFilter
D='/tmp/claude-0/s/365252558276/scratchpad/'; F='/home/user/Reels-factory/public/fonts/'
SQ=0.66
def shadow(l,a=150,r=6):
    al=l.split()[3]; sh=Image.new('RGBA',l.size,(0,0,0,0)); sh.putalpha(al.point(lambda v:v*a//255)); return Image.alpha_composite(sh.filter(ImageFilter.GaussianBlur(r)),l)
def line(t,size,weight='Medium',fill='white',spans=(),hl=(125,242,194,255),ink=(15,15,15,255),track=0.0):
    f=ImageFont.truetype(F+f'Pretendard-{weight}.woff2',size); d=ImageDraw.Draw(Image.new('RGBA',(1,1)))
    sp=size*track
    pos=[];x=30
    for c in t: pos.append(x); x+=d.textlength(c,font=f)+sp
    pos.append(x)
    im=Image.new('RGBA',(int(x+30),int(size*1.6)),(0,0,0,0)); dd=ImageDraw.Draw(im)
    bb=f.getbbox('Hg가'); top=size*0.2+bb[1]-size*0.12; bot=size*0.2+bb[3]+size*0.1
    for a,b in spans: dd.rounded_rectangle((pos[a]-size*0.16,top,pos[b]-sp+size*0.16,bot),int(size*0.18),fill=hl)
    for i,c in enumerate(t):
        inside=any(a<=i<b for a,b in spans)
        dd.text((pos[i],size*0.2),c,font=f,fill=ink if inside else fill)
    im=im.resize((max(1,int(im.width*SQ)),im.height),Image.LANCZOS)
    return im.crop((0,0,im.width,im.height))
def place(canvas,img,y): canvas.alpha_composite(img,((1080-img.width)//2,int(y)))
