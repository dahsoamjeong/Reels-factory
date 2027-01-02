"""Cover in the tall-white style.  python3 cover.py config.json
config: {"video": "original phone video (best quality)", "time": 45.07,   # or "image": "frame.png"
         "title": {"rows": [["My vision",165],["for 2027",165]]}, "out": "out/xxx-cover.jpg"}
Picks the sharpest frame within +-0.4s, denoise+lanczos upscale+light sharpen, brightness 1.06."""
import sys,json,os,subprocess,tempfile,glob
sys.path.insert(0,os.path.dirname(__file__)); from tallkit import *
from PIL import ImageEnhance
cfg=json.load(open(sys.argv[1])); tmp=tempfile.mkdtemp()
P=lambda p:p if os.path.isabs(p) else os.path.join(ROOT,p)
if 'image' in cfg: best=P(cfg['image'])
else:
    t=cfg['time']; subprocess.run(['ffmpeg','-v','error','-ss',str(max(0,t-0.4)),'-t','0.8','-i',P(cfg['video']),'-vsync','0',tmp+'/%02d.png'],check=True)
    best=max(glob.glob(tmp+'/*.png'),key=lambda f:np.abs(np.diff(np.array(Image.open(f).convert('L'),np.float32),axis=1)).mean())
subprocess.run(['ffmpeg','-v','error','-y','-i',best,'-vf','hqdn3d=1.5:1.5:0:0,scale=1080:1920:flags=lanczos,unsharp=5:5:0.8:5:5:0',tmp+'/bg.png'],check=True)
bg=ImageEnhance.Brightness(Image.open(tmp+'/bg.png').convert('RGB')).enhance(1.06).convert('RGBA')
bg.alpha_composite(grad(np.clip((680-Y)/320,0,1)*0.42))
T,bot=title_img(cfg['title']['rows'],cfg['title'].get('kr')); print('title bottom',bot,'(keep above the head)')
T.alpha_composite(logo(347),((1080-347)//2,1590)); bg.alpha_composite(shadow(T,170,8))
bg.convert('RGB').save(P(cfg['out']),quality=97,subsampling=0); print('saved',cfg['out'])
