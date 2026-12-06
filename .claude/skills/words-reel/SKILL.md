---
name: words-reel
description: 소밍랩 "단어 바뀜" 키네틱 타이포 릴스 영상과 같은 스타일 썸네일을 만든다. 큰 글씨가 한 덩어리씩 위치·크기를 바꿔 튀어나오는 형식 (예: "pov: 소밍쌤 수업 끝나고 내 감정과 감각이 어떻게 변했냐면" → 단어마다 하나씩 → 전후 모아보기 → CTA + 로고). 사용자가 "단어 바뀜 릴스", "words 릴스", "이 스타일로", "키네틱 글씨", "글자 크게 하나씩", 또는 이 형식의 썸네일을 요청할 때 사용.
---

# 단어 바뀜 릴스 + 썸네일 (SOAMING LAB)

완성 예시 (그대로 복사해 시작점으로 쓰기):
- 영상: `episodes/words-01.json` → 컴포지션 `WordsReel` (`src/WordsReel.jsx`)
- 썸네일: `covers/words-01.json` → 컴포지션 `WordsCover` (같은 파일)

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

## 세리프 매거진 스타일 (사용자가 "넘 좋다"고 고른 참고 스타일, 다음 릴스부터 기본 후보)

참고: 외국 인플루언서 릴스처럼 잡지 표지 느낌. 예시 장면은 `episodes/serif-demo.json`.
기존 고딕 키네틱(위)과 둘 중 무엇으로 할지 기획안에서 사용자에게 먼저 물어볼 것.

- 조각에 `font`를 지정:
  - `"serif"`: 영어 Playfair Display + 한글 Noto Serif KR. 줄 간격이 좁아(0.86) 위아래가 살짝 겹침. `italic: true`(영어만 기울어짐), `weight: 700`으로 강조.
  - `"caps"`: 글자 사이를 넓게 띄운 작은 고딕 대문자 받침 줄 (size 30~36). 예: `pitch first` → P I T C H  F I R S T.
  - `"sub"`: 일반 대사 자막. 작은 세리프 한 줄 (size 44~48), 화면 위(y ~262) 가운데.
- **강조 묶음 구성** (가운데 정렬 `align: "center"`, 3~4줄을 한 덩어리로):
  1. 작은 줄 (serif 84~96) — 예: 기다리지 말고 / don't wait
  2. **핵심 한 단어를 아주 크게** (serif 700, 260~300, 영어는 italic) — 예: 제안 / Pitch
  3. 중간 줄 (serif 120~130) — 예: 하세요 / them.
  4. 받침 caps 줄 (34) — 예: PITCH FIRST
  - y는 앞줄 크기의 0.85배 정도만 내려서 겹치게. delay 0 → .2 → .45 → .7.
- 강조 묶음은 얼굴을 피해 몸 위(가슴~허리) 또는 얼굴이 작게 나오는 장면에 둔다. 얼굴 클로즈업 장면은 `sub` 한 줄만.
- 영상 블러는 0, dim 0.1 정도. 위쪽 그림자(shadeTop)는 sub 자막이 밝은 배경에 있을 때만.
- 글씨체가 늦게 받아져서 다른 글씨체로 찍히지 않도록 템플릿이 그리기 전에 글씨체를 미리 받아둔다(`useFontsReady`). 새 글씨체를 쓰면 `FONTS`에 추가.
