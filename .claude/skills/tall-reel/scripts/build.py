"""Build a reel in the tall-white style.  python3 build.py config.json
config: {
 "video": "path 1080x1920 with audio (the full source, already scaled)",
 "segments": [[start,end],...]   # optional: cut & join (cut at narration pauses)
 "title": {"rows": [["Hook line",140],["second",140]], "kr": "small Korean line", "label": "PART 1" (opt), "end": 3.6},
 "captions": [{"start":s,"end":e,"en":"English sentence","kr":"Korean"}],   # source-video time
 "out": "out/xxx.mp4",
 "caption_bottom": 1270, "maxw": 900, "shade": "top"(opt)   # optional; landscape(letterbox) video: 1380 / 800 (captions in the black band)
}"""
import sys,json,os,subprocess,tempfile
sys.path.insert(0,os.path.dirname(__file__)); from tallkit import *
cfg=json.load(open(sys.argv[1])); tmp=tempfile.mkdtemp()
def P(p): return p if os.path.isabs(p) else os.path.join(ROOT,p)
V=P(cfg['video']); segs=cfg.get('segments')
# layers
if cfg.get('shade')=='top':   # captions in the top area (face lower in frame): darken top only
    grad(np.clip((cfg.get('shade_end',640)-Y)/260,0,1)*cfg.get('shade_alpha',0.45)).save(tmp+'/base.png')
else:
    grad(np.maximum(np.clip((420-Y)/180,0,1)*0.3,np.exp(-((Y-1300)/190)**2)*0.42)).save(tmp+'/base.png')
grad(np.clip((680-Y)/320,0,1)*0.42).save(tmp+'/tshade.png')
t=cfg['title']; T,bot=title_img(t['rows'],t.get('kr'),label=t.get('label')); print('title bottom',bot,'(keep above the head)')
shadow(T).save(tmp+'/title.png')
L=Image.new('RGBA',(1080,1920),(0,0,0,0)); L.alpha_composite(logo(230),((1080-230)//2,235)); shadow(L,150,5).save(tmp+'/logo.png')
# caption lines
CB=cfg.get('caption_bottom',1270); MAXW=cfg.get('maxw',900)
items=[]
for c in cfg['captions']:
    if 'lines' in c:   # explicit [en,kr] pairs: Korean moves with each English line (one line each)
        pairs=c['lines']
    else:
        pairs=[(l,c.get('kr','')) for l in phrase_lines(c['en'],96,'Medium',MAXW)]
        if len(pairs)>1: pairs=[(l,c.get('kr','') if i==0 else '') for i,(l,_) in enumerate(pairs)] if False else pairs
    tot=sum(len(e) for e,_ in pairs); a=c['start']
    for i,(e,k) in enumerate(pairs):
        b_=c['end'] if i==len(pairs)-1 else a+(c['end']-c['start'])*len(e)/tot; items.append((a,b_,e,k)); a=b_
def fitline(t,size,maxw):
    while size>40:
        im=line(t,size,'Medium')
        if im.width<=maxw: return im
        size-=4
    return line(t,size,'Medium')
for i,(a,b,l,kr) in enumerate(items):
    C=Image.new('RGBA',(1080,1920),(0,0,0,0)); im=fitline(l,96,MAXW); place(C,im,CB-im.height); y=CB+30
    if kr:
        if any('lines' in c for c in cfg['captions']):
            km=fitline(kr,46,MAXW-20); place(C,km,y)
        else:
            for kl in fit(kr,46,'Medium',MAXW-20):
                km=line(kl,46,'Medium'); place(C,km,y); y+=km.height+16
    shadow(C,160,6).save(tmp+f'/c{i:03d}.png')
# cut
src=V
if segs:
    fc=''
    for j,(s,e) in enumerate(segs):
        fc+=f"[0:v]trim={s}:{e},setpts=PTS-STARTPTS[v{j}];[0:a]atrim={s}:{e},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st={e-s-0.06:.2f}:d=0.06[a{j}];"
    fc+=''.join(f'[v{j}][a{j}]' for j in range(len(segs)))+f"concat=n={len(segs)}:v=1:a=1[v][a]"
    src=tmp+'/cut.mp4'; subprocess.run(['ffmpeg','-v','error','-y','-i',V,'-filter_complex',fc,'-map','[v]','-map','[a]','-c:v','libx264','-crf','17','-preset','veryfast','-c:a','aac','-b:a','192k',src],check=True)
else: segs=[[0,1e9]]
caps=[];off=0
for s,e in segs:
    for i,(a,b,_,_) in enumerate(items):
        if a>=s-0.05 and a<e-0.2: caps.append((i,max(0,a-s)+off,min(b,e)-s+off))
    off+=e-s
TE=t.get('end',3.6)
cmd=['ffmpeg','-v','error','-y','-i',src,'-i',tmp+'/base.png','-i',tmp+'/tshade.png','-i',tmp+'/title.png','-i',tmp+'/logo.png']
for i,_,_ in caps: cmd+=['-i',tmp+f'/c{i:03d}.png']
fc=f"[0:v][1:v]overlay[w];[2:v][3:v]overlay,fade=t=out:st={TE-0.4}:d=0.4:alpha=1[tt];[w][tt]overlay=enable='lte(t,{TE})'[v0];"
for k,(i,a,b) in enumerate(caps): fc+=f"[v{k}][{k+5}:v]overlay=enable='between(t,{a:.2f},{b-0.01:.2f})'[v{k+1}];"
fc+=f"[v{len(caps)}][4:v]overlay=enable='gt(t,{TE})'[out]"
fc=fc.replace('[out]','[o0]')+';[o0]scale=in_range=auto:out_range=tv,format=yuv420p[out]'
# Instagram-safe: standard yuv420p (not yuvj420p, which glitched in the IG editor), fixed 1s keyframes, faststart
cmd+=['-filter_complex',fc,'-map','[out]','-map','0:a','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-profile:v','high','-level','4.1','-preset','medium','-b:v','9M','-maxrate','11M','-bufsize','18M','-g','30','-keyint_min','30','-sc_threshold','0','-r','30','-movflags','+faststart','-threads','4','-c:a','aac','-b:a','192k','-ar','48000',P(cfg['out'])]
subprocess.run(cmd,check=True); print('done',cfg['out'],len(caps),'caption lines')
