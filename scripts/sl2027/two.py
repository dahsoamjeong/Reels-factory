import sys,json,subprocess; sys.path.insert(0,'/tmp/claude-0/s/365252558276/scratchpad')
from tall import *
from PIL import Image
D='/tmp/claude-0/s/365252558276/scratchpad/'
src=open(D+'sl27d.py').read()
code=src.split('TEND=6.3')[0].split('# title')[0]+'\n'+src.split('# title')[1].split('TEND=6.3')[0]
code=code.replace("shadow(C,160,6).save(D+f'sl/w{i:02d}.png')","pass").replace("shadow(T,170,7).save(D+'sl/tallT_w.png')","pass")
g={}; exec(code,g); items=g['items']
W=(255,255,255,255); V='/home/user/Reels-factory/public/words-sl27.mp4'
EP=[('ep1',[(22.35,28.95),(35.55,40.9),(43.2,58.6)],[("AI is changing",116),("everything.",116),("Here's what I'm keeping.",66)],"AI가 모든 걸 바꾸는 시대, 내가 지키는 것"),
    ('ep2',[(6.3,12.95),(63.45,85.4)],[("My vision",150),("for 2027",150)],"2027년, 소밍랩의 비전")]
for name,segs,rows,kr in EP:
    T=Image.new('RGBA',(1080,1920),(0,0,0,0)); y=232
    for t,s in rows:
        im=line(t,s,'Bold',W,track=-0.01); bb=im.getbbox(); im=im.crop((0,bb[1],im.width,bb[3])); place(T,im,y); y+=im.height+(30 if s<100 else 22)
    k=line(kr,46,'Medium'); bb=k.getbbox(); k=k.crop((0,bb[1],k.width,bb[3])); place(T,k,y+12); print(name,'bottom',y+12+k.height)
    shadow(T,170,7).save(D+f'sl/{name}T.png')
    fc='';caps=[];off=0
    for j,(s,e) in enumerate(segs):
        fc+=f"[0:v]trim={s}:{e},setpts=PTS-STARTPTS[v{j}];[0:a]atrim={s}:{e},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st={e-s-0.06:.2f}:d=0.06[a{j}];"
        for i,(a,b,*_) in enumerate(items):
            if a>=s-0.05 and a<e-0.2: caps.append((i,max(0,a-s)+off,min(b,e)-s+off))
        off+=e-s
    fc+=''.join(f'[v{j}][a{j}]' for j in range(len(segs)))+f"concat=n={len(segs)}:v=1:a=1[v][a]"
    subprocess.run(['ffmpeg','-v','error','-y','-i',V,'-filter_complex',fc,'-map','[v]','-map','[a]','-c:v','libx264','-crf','17','-preset','veryfast','-c:a','aac','-b:a','192k',D+'cut.mp4'],check=True)
    TE=3.6; out=f'/home/user/Reels-factory/out/soaminglab-2027-{name}.mp4'
    cmd=['ffmpeg','-v','error','-y','-i',D+'cut.mp4','-i',D+'sl/base_b.png','-i',D+'sl/tshade.png','-i',D+f'sl/{name}T.png','-i',D+'sl/logo_top.png']
    for i,_,_ in caps: cmd+=['-i',D+f'sl/w{i:02d}.png']
    f2=f"[0:v][1:v]overlay[w];[2:v][3:v]overlay,fade=t=out:st={TE-0.4}:d=0.4:alpha=1[tt];[w][tt]overlay=enable='lte(t,{TE})'[v0];"
    for k_,(i,a,b) in enumerate(caps): f2+=f"[v{k_}][{k_+5}:v]overlay=enable='between(t,{a:.2f},{b-0.01:.2f})'[v{k_+1}];"
    f2+=f"[v{len(caps)}][4:v]overlay=enable='gt(t,{TE})'[out]"
    cmd+=['-filter_complex',f2,'-map','[out]','-map','0:a','-c:v','libx264','-crf','19','-preset','veryfast','-threads','4','-c:a','copy',out]
    subprocess.run(cmd,check=True); print('done',name,round(off,1),len(caps))
