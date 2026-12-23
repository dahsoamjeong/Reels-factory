import subprocess, os
U='/root/.claude/uploads/5cdc7a38-60f0-5845-b96a-b4a796ffc997'
TOP=U+'/1ce33c3c-ScreenRecording_12-24-2026_00-28-29_1.mp4'; HER=U+'/ba95c53e-VID_20261224004257732.mp4'
T0,T1=21.75,71.4
# (위 영상 시각, 내 영상 시각): 다리가 올라가는 순간끼리 맞춤
A=[(21.75,0.0),(23.55,1.6),(25.0,3.0),(26.45,4.2),(27.8,5.45),(29.2,7.0),(30.65,8.3),(32.0,9.95),
   (45.5,21.5),(47.5,23.0),(52.4,28.25),(56.6,33.5),(60.0,37.5),(63.0,41.5),(65.9,45.25),(68.6,49.25),(70.5,52.0),(71.4,53.0)]
os.makedirs('p80',exist_ok=True)
lst=open('p80/list.txt','w')
for i,((ta,ha),(tb,hb)) in enumerate(zip(A,A[1:])):
    r=(tb-ta)/(hb-ha); f=f'p80/s{i:02d}.mp4'
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(ha),'-t',str(hb-ha+0.5),'-i',HER,'-an','-threads','2',
      '-vf',f'setpts=(PTS-STARTPTS)*{r},fps=30,scale=1080:-2','-t',f'{tb-ta:.4f}','-c:v','libx264','-crf','17','-preset','fast',f],check=True)
    lst.write(f"file 's{i:02d}.mp4'\n"); print(i,f'{r:.2f}')
lst.close()
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-i','p80/list.txt','-c','copy','p80/her.mp4'],check=True)
d=T1-T0
fc=('color=black:s=1080x1920:r=30:d=%.3f[bg];'
    '[0:v]trim=%.3f:%.3f,setpts=PTS-STARTPTS,fps=30,scale=1080:-2[t];'
    '[1:v]setpts=PTS-STARTPTS,scale=1080:-2[h];'
    '[3:v]scale=347:-1[lg];'
    '[bg][t]overlay=0:200[a];[a][h]overlay=0:1015[b];[b][2:v]overlay=0:848[c];[c][lg]overlay=(W-w)/2:1665[v];'
    '[0:a]atrim=%.3f:%.3f,asetpts=PTS-STARTPTS,afade=t=in:d=0.1,afade=t=out:st=%.3f:d=0.6,loudnorm=I=-14:TP=-1.5,aresample=48000[au]'
    ) % (d,T0,T1,T0,T1,d-0.6)
subprocess.run(['ffmpeg','-v','error','-y','-i',TOP,'-i','p80/her.mp4','-i','title80.png','-i','/home/user/Reels-factory/public/brand/logo-white-full.png',
  '-filter_complex',fc,'-map','[v]','-map','[au]','-t',f'{d:.3f}','-c:v','libx264','-crf','20','-preset','fast','-pix_fmt','yuv420p','-threads','3',
  '-c:a','aac','-b:a','192k','-movflags','+faststart','/home/user/Reels-factory/out/pilates-80s.mp4'],check=True)
print('done')
