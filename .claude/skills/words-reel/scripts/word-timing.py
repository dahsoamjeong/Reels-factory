# 영상 속 말소리가 몇 초에 나오는지 찾아 한 줄씩 출력 (단어마다 글씨를 띄울 타이밍용)
# 사용: ffmpeg -y -i public/words-NN.mp4 -ac 1 -ar 16000 /tmp/v.wav
#       python3 word-timing.py /tmp/v.wav
# 출력: "시작초 끝초 들린말"  (인식된 글자는 틀릴 수 있으니 사용자가 알려준 단어를 우선)
import sys, sherpa_onnx, soundfile as sf, numpy as np
m = '/root/video-tools/sherpa/sherpa-onnx-whisper-turbo/'
rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=m+'turbo-encoder.int8.onnx', decoder=m+'turbo-decoder.int8.onnx',
    tokens=m+'turbo-tokens.txt', language='ko', task='transcribe', num_threads=4)
a, sr = sf.read(sys.argv[1], dtype='float32')
hop, win = 160, 480
env = np.array([np.sqrt(np.mean(a[i:i+win]**2)) for i in range(0, len(a)-win, hop)])
db = 20*np.log10(env+1e-6)
on = db > (np.median(db) + 6)
segs, s = [], None
for i, v in enumerate(on):
    t = i/100
    if v and s is None: s = t
    if not v and s is not None:
        if t - s > 0.15: segs.append([s, t])
        s = None
mg = []
for x in segs:  # 0.35초 안의 쉼은 한 덩어리로
    if mg and x[0] - mg[-1][1] < 0.35: mg[-1][1] = x[1]
    else: mg.append(x)
for s0, e0 in mg:
    st = rec.create_stream(); st.accept_waveform(sr, a[int(max(0, s0-0.1)*sr):int((e0+0.1)*sr)]); rec.decode_stream(st)
    print(f"{s0:.2f} {e0:.2f} {st.result.text.strip()}", flush=True)
