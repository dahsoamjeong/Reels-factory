import sys,json,subprocess; sys.path.insert(0,'/tmp/claude-0/s/365252558276/scratchpad')
from tall import *
from PIL import Image
D='/tmp/claude-0/s/365252558276/scratchpad/'
src=open(D+'sl27d.py').read()
code=src.split('TEND=6.3')[0].split('# title')[0]+'\n'+src.split('# title')[1].split('TEND=6.3')[0]
code=code.replace("shadow(C,160,6).save(D+f'sl/w{i:02d}.png')","pass").replace("shadow(T,170,7).save(D+'sl/tallT_w.png')","pass")
g={}; exec(code,g); items=g['items']
W=(255,255,255,255)
EP=[(1,(6.3,20.3),["It started","4 years ago."],"4년 전, 한 인연에서 시작됐어요"),
    (2,(22.35,40.9),["AI is changing","how we live."],"AI가 삶을 바꾸는 시대"),
    (3,(43.2,58.6),["Wellness isn't","just a workout."],"웰니스는 운동만이 아니에요"),
    (4,(61.1,85.4),["My vision","for 2027"],"2027년, 소밍랩의 비전")]
V='/home/user/Reels-factory/public/words-sl27.mp4'
for n,(s,e),en,kr in EP:
    T=Image.new('RGBA',(1080,1920),(0,0,0,0)); y=236
    p=line(f"PART {n}",44,'Bold',W,track=0.12); bb=p.getbbox(); p=p.crop((0,bb[1],p.width,bb[3])); place(T,p,y); y+=p.height+28
    for t in en:
        im=line(t,140,'Bold',W,track=-0.01); bb=im.getbbox(); im=im.crop((0,bb[1],im.width,bb[3])); place(T,im,y); y+=im.height+24
    k=line(kr,48,'Medium'); bb=k.getbbox(); k=k.crop((0,bb[1],k.width,bb[3])); place(T,k,y+16); print(n,'bottom',y+16+k.height)
    shadow(T,170,7).save(D+f'sl/ep{n}T.png')
    caps=[(i,max(0,a-s),min(b,e)-s) for i,(a,b,*_) in enumerate(items) if a>=s-0.05 and a<e-0.2]
    TE=3.4; out=f'/home/user/Reels-factory/out/soaminglab-2027-part{n}.mp4'
    cmd=['ffmpeg','-v','error','-y','-ss',str(s),'-t',str(e-s),'-i',V,'-i',D+'sl/base_b.png','-i',D+'sl/tshade.png','-i',D+f'sl/ep{n}T.png','-i',D+'sl/logo_top.png']
    for i,_,_ in caps: cmd+=['-i',D+f'sl/w{i:02d}.png']
    fc=f"[0:v][1:v]overlay[w];[2:v][3:v]overlay,fade=t=out:st={TE-0.4}:d=0.4:alpha=1[tt];[w][tt]overlay=enable='lte(t,{TE})'[v0];"
    for k_,(i,a,b) in enumerate(caps): fc+=f"[v{k_}][{k_+5}:v]overlay=enable='between(t,{a:.2f},{b-0.01:.2f})'[v{k_+1}];"
    fc+=f"[v{len(caps)}][4:v]overlay=enable='gt(t,{TE})'[out]"
    cmd+=['-filter_complex',fc,'-map','[out]','-map','0:a','-af','afade=t=in:d=0.05,afade=t=out:st=%.2f:d=0.15'%(e-s-0.15),'-c:v','libx264','-crf','19','-preset','veryfast','-threads','4','-c:a','aac','-b:a','192k',out]
    subprocess.run(cmd,check=True); print('done',n,round(e-s,1),len(caps))
