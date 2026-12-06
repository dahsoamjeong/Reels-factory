---
name: words-reel
description: 소밍랩 "고딕 키네틱" 릴스와 표지를 만든다. 굵은 흰 고딕 글씨가 왼쪽·오른쪽 지그재그로 튀어나오는 스타일. 두 가지 예시가 있다 — (A) 단어 바뀜 릴스 words-01 ("pov: 소밍쌤 수업 끝나고…", 단어 하나씩 → 전후 모아보기 → CTA), (B) 오늘 만든 Danp 협찬 브이로그 words-02 (말하는 영상 위에 한국어 크게 + 영어 작게, 지난 편 표지로 시작, 말 없는 구간 삭제, 소리 키우기). 사용자가 "단어 바뀜", "오늘 거", "Danp 릴스처럼", "고딕 스타일", "키네틱 글씨", "글자 크게 하나씩"을 말하면 사용. 세리프·매거진 느낌은 serif-reel 스킬.
---

# 고딕 키네틱 릴스 + 표지 (SOAMING LAB)

> 스타일이 두 개 저장돼 있어요. 사용자가 어느 쪽인지 말하지 않았으면 기획안에서 먼저 물어볼 것.
> - **고딕 키네틱** (이 스킬): 굵은 흰 고딕, 지그재그. 예시 A·B
> - **세리프 매거진** (`serif-reel` 스킬): 잡지 느낌 세리프, 가운데 겹쳐 쌓기

완성 예시 (그대로 복사해 시작점으로 쓰기). 컴포지션은 `WordsReel` / `WordsCover` (`src/WordsReel.jsx`):
- **A. 단어 바뀜** — 영상 `episodes/words-01.json`, 표지 `covers/words-01.json`
- **B. 오늘 만든 Danp 협찬 브이로그 (말하는 영상)** — 영상 `episodes/words-02.json`, 표지 `covers/words-02.json`

## 꼭 지킬 규칙 (사용자가 강하게 요청한 것)

1. **만들기 전에 먼저 컨펌.** 기획(문구·장면 순서) → 미리보기 스틸 몇 장 → 사용자 OK → 그때 전체 렌더. 허락 없이 전체 영상을 렌더하지 않는다.
2. **사용자 문구를 마음대로 바꾸지 않는다.** 줄이거나 다듬고 싶으면 먼저 제안하고 묻는다.
3. **인스타 안전 영역 안에 글씨를 둔다**: 위 220px, 아래 y>1540, 오른쪽 버튼 x>940 (y 900~1540), 양옆 70px. 미리보기마다 `scripts/safe-check.py`로 확인.
4. 설명은 쉬운 한국어로, 지금 무슨 작업 중인지 먼저 한 줄로.

## 진행 순서

1. **재료 받기**: 영상 파일, 제목 문구, 단어 목록(사용자가 직접 알려주는 단어가 정답), 썸네일 사진.
2. **영상 변환** (아이폰 HEVC → h264, 세로 1080×1920):
   `ffmpeg -y -i 원본.mov -vf "scale=1080:1920,setsar=1,fps=30" -c:v libx264 -crf 17 -c:a aac public/words-NN.mp4`
3. **단어 타이밍 찾기**: `ffmpeg -y -i public/words-NN.mp4 -ac 1 -ar 16000 /tmp/v.wav` 후
   `python3 .claude/skills/words-reel/scripts/word-timing.py /tmp/v.wav`
   (모델이 없으면 아래 "도구 설치" 참고). 단어가 말에 맞춰 하나씩 나오게 장면 start/end를 정한다.
4. **기획안 제시** → 사용자 컨펌.
5. **`episodes/words-NN.json` 작성** (words-01.json 복사 후 수정).
6. **미리보기 스틸**: `npx remotion still src/index.jsx WordsReel out/p.png --props=episodes/words-NN.json --frame=N` (장면별 몇 장) → 안전 영역 확인 → 사용자에게 보여주고 컨펌.
7. **전체 렌더**: `npx remotion render src/index.jsx WordsReel out/words-NN.mp4 --props=episodes/words-NN.json`
8. **썸네일**: 사진을 `public/cover-words-NN.jpg`로 복사 → `covers/words-NN.json` → `npx remotion still src/index.jsx WordsCover out/words-NN-cover.png --props=covers/words-NN.json` → 컨펌.
9. 커밋·푸시. (영상/사진 파일은 .gitignore라 커밋 안 됨 → 사용자에게 out/ 파일 다운로드 안내)

## 영상 디자인 (WordsReel)

- 배경: 원본 영상 전체에 얇은 블러 `blur: 4`, 어둡게 `dim: 0.22`. 원본이 끝나면(`videoSec`) 마지막 화면을 멈춰서 씀(소리 없음 → 인스타에서 음악 추가 안내).
- 글씨: Pretendard 800, 흰색, 살짝 좁고 길쭉하게(`squeeze [0.86, 1.12]`), 스프링으로 톡 튀어나옴.
- 한 장면에 큰 글씨 덩어리 1~6개, **줄마다 왼쪽(x:90)·오른쪽 정렬(align:"right", x:150) 지그재그**, 크기도 섞기 (작은 60~72 / 중간 110~150 / 큰 220~260).
- `delay`(초)로 덩어리를 순서대로 등장 (0, .15, .5, .85 …).
- 장면 구성:
  1. **인트로** (~2.6초): `pov:` 작게 → 제목을 3~6덩어리로 쪼개 지그재그.
  2. **단어 장면**: 말에 맞춰 한 단어씩 아주 크게 (220~260). 두 단어짜리는 두 줄로 (예: 웃으면서 / 했다).
  3. **모아보기**: `수업 전` → 이전 단어들 `strike:true, dim:true` (빨간 줄) → `수업 후` → 모든 단어 지그재그 (size 104, y 80씩, delay .15+i·.08).
  4. **CTA** (~2초, 모아보기와 다른 장면으로 분리): 예) 에너지 / 얻고 싶은 분? / 소밍쌤 수업 / 오세요 + 로고 `{"logo": true}`.
- **로고 위치는 항상 고정** (사용자 요청): 조각에 `{"logo": true}`만 넣으면 `LOGO` 상수 위치(가운데, 폭 347, y 1580)에 나옴. 사용자가 직접 정한 위치이고, 더 내리면 인스타 화면에 가려짐. 위치를 장면마다 따로 정하거나 바꾸지 말 것. 맨 위 첫 글씨는 y 236에서 시작.
- 조각 옵션: `text, x, y, size, delay, align('right'|'center'), strike, dim, weight, image, width`.

## 예시 B: 말하는 브이로그 + 한/영 자막 (words-02, 오늘 Danp 협찬 릴스)

- **흐림 없음** `blur: 0`, `dim: 0.08`. 대신 위쪽만 어둡게 `shadeTop: 0.55, shadeTopEnd: 950` (밝은 천장 위 흰 글씨용).
- 글씨는 모두 얼굴 위쪽(y 236~700). 한 장면 = 한국어 1~3덩어리 지그재그 + 그 아래 **영어 한 줄** (`weight: 700`, size 38~50).
- **지난 편과 이어질 때**: `introImage: "cover-words-NN-prev.jpg", introSec: 1.5` → 지난 편 표지 위에 "지난 편 · Previously". 제목은 지난 편과 같은 POV 형식.
- **말 없는 구간 삭제**: 걷는 장면 등 그림이 되는 부분은 살리고, 마이크 들고 말하다 끊긴 구간만 자르기. VAD(`/tmp` 스크래치의 vad2 방식: silero, min_silence 0.25)로 말 구간 찾기 → ffmpeg trim/concat (각 조각 앞뒤 0.03초 페이드) → `public/words-NN-cut.mp4`. 자막 시간도 잘린 만큼 옮기기.
- **소리 키우기** (폰 녹음은 작음): `ffmpeg -i cut.mp4 -c:v copy -af "highpass=f=80,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -c:a aac -b:a 192k public/words-NN-loud.mp4` → `video`에 사용.
- **자막은 말보다 먼저 나오면 안 됨**: 말 구간 시작부터 0.3초씩 창을 늘려가며 인식해서, 단어가 처음 들리는 시각에 장면/조각 delay를 맞춘다 (word-timing.py만으로는 부정확).
- 화면이 흔들리거나 폰을 떨어뜨린 순간엔 재치 있는 문구로 덮기 (예: 설렘 주체 못하고 / 폰 떨굼). **이모지는 쓰지 않음** (사용자 요청).
- 마지막: 메시지 문구 + `{"logo": true}`. 원본이 끝나면 화면 멈춤(소리 없음 → 인스타에서 음악).
- 표지: 제목은 위쪽 어두운 배경, 머리를 가리지 않게 첫 줄 y 236부터 (56 / 120 / 120 / 영어 36), 얼굴 밝게 `brightness 1.12`.

## 썸네일 디자인 (WordsCover) — 사용자가 마음에 들어한 버전

- 사진을 꽉 채우고 `imagePosition`으로 얼굴 위치 조정 (예: "43% 50%").
- **얼굴은 밝게**: `brightness: 1.12`, 위쪽 어둡게 깔기는 제목 영역까지만 (`shadeTop: 0.42`, `shadeTopEnd: 680`). 그림자가 얼굴까지 내려오지 않게 할 것.
- 로고는 `{"logo": true}` (고정 위치 y 1580, 지난 편 표지와 같은 자리). 첫 글씨는 y 236.
- 제목 배치 (words-01): `pov:` (90, 250, 64) / 첫 줄 (90, 330, 118) / 둘째 줄 오른쪽 정렬 (R150, 490, 118) / 마지막 궁금증 줄은 아래쪽 (90, 1330, 140) — 얼굴과 몸을 가리지 않게 위·아래로 나눔.
- 얼굴이 "바뀌었다"는 말이 나오면 밝기·그림자 문제일 가능성이 큼 → 원본과 얼굴 부분 크롭 비교 이미지를 만들어 보여주기.

## 도구 설치 (새 세션에 모델이 없을 때)

huggingface.co는 막혀 있어서 GitHub에서 받는다:
```
pip install sherpa-onnx soundfile
mkdir -p /root/video-tools/sherpa && cd /root/video-tools/sherpa
curl -LO https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-turbo.tar.bz2 && tar xjf sherpa-onnx-whisper-turbo.tar.bz2
curl -LO https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/silero_vad.onnx
```
