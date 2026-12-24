---
name: serif-reel
description: 소밍랩 "세리프 매거진" 스타일 릴스 자막을 만든다. 외국 인플루언서 릴스처럼 잡지 표지 느낌의 세리프 글씨(영어 Playfair Display + 한글 Noto Serif KR)를 가운데에 크기 다르게 겹쳐 쌓고(작은 줄 / 핵심 단어 아주 크게 / 중간 줄 / 자간 넓은 대문자 받침), 평소 대사는 작은 세리프 한 줄로. 사용자가 "세리프", "매거진", "잡지 느낌", "이 건", "참고 영상 레이아웃", "the most useful 스타일"을 말하면 사용. 굵은 고딕 지그재그(오늘 Danp 릴스, 단어 바뀜)는 words-reel 스킬.
---

# 세리프 매거진 릴스 (SOAMING LAB)

> 스타일이 두 개 저장돼 있어요. 사용자가 어느 쪽인지 말하지 않았으면 기획안에서 먼저 물어볼 것.
> - **세리프 매거진** (이 스킬)
> - **고딕 키네틱** (`words-reel` 스킬): 오늘 만든 Danp 협찬 릴스, 단어 바뀜 릴스

참고한 영상: 빨간 니트 인플루언서가 "the most / **useful** / identity crisis / O F  M Y  L I F E"를 가운데에 겹쳐 쌓고, 평소 대사는 위쪽 작은 세리프 한 줄("and I was", "just posting content")로 처리한 릴스. 사용자가 "넘 좋다"고 고른 레이아웃.

## 공통 규칙 · 진행 순서 · 도구

`words-reel` 스킬과 같다. 꼭 그 스킬의 **꼭 지킬 규칙**(먼저 컨펌, 문구 마음대로 안 바꾸기, 안전 영역, 쉬운 설명), **진행 순서**, **예시 B의 말 없는 구간 삭제·소리 키우기·자막 타이밍 맞추기**, **로고 고정 위치**를 따른다. 템플릿도 같다: `WordsReel` / `WordsCover` (`src/WordsReel.jsx`). 이모지 쓰지 않음.

예시 장면: `episodes/serif-demo.json` (미리보기: 한글 묶음, 영어 묶음, sub 자막)

## 글씨 스타일 (조각의 `font`)

- `"serif"`: 영어 Playfair Display + 한글 Noto Serif KR. 줄 간격 0.86이라 위아래가 살짝 겹침. `italic: true`(영어만 기울어짐), `weight: 700`으로 강조.
- `"caps"`: 글자 사이를 넓게 띄운 작은 고딕 대문자 받침 줄 (size 30~36). 예: `pitch first` → P I T C H  F I R S T.
- `"sub"`: 일반 대사 자막. 작은 세리프 한 줄 (size 44~48), 화면 위(y ~262) 가운데 `align: "center"`.

## 강조 묶음 (핵심 문장마다 하나)

가운데 정렬 `align: "center"`, 3~4줄을 한 덩어리로:
1. 작은 줄 (serif 84~96) — 예: 기다리지 말고 / *don't wait*
2. **핵심 한 단어를 아주 크게** (serif `weight: 700`, 260~300, 영어는 `italic`) — 예: **제안** / ***Pitch***
3. 중간 줄 (serif 120~130) — 예: 하세요 / them.
4. 받침 caps 줄 (34) — 예: PITCH FIRST
- y는 앞줄 크기의 0.85배쯤만 내려서 겹치게. delay 0 → .2 → .45 → .7.

예시 (serif-demo.json 첫 장면):
```json
{"text": "기다리지 말고", "font": "serif", "size": 84, "y": 700, "align": "center", "delay": 0},
{"text": "제안", "font": "serif", "weight": 700, "size": 300, "y": 770, "align": "center", "delay": 0.2},
{"text": "하세요", "font": "serif", "size": 130, "y": 1030, "align": "center", "delay": 0.45},
{"text": "pitch first", "font": "caps", "size": 34, "y": 1210, "align": "center", "delay": 0.7}
```

## 배치

- 강조 묶음은 **얼굴을 피해** 몸 위(가슴~허리)나 얼굴이 작게 나오는 장면에. 얼굴 클로즈업 장면은 `sub` 한 줄만.
- 영상 블러 0, `dim` 0.1 정도. 위쪽 그림자(`shadeTop`)는 sub 자막이 밝은 배경 위에 있을 때만.
- 로고는 `{"logo": true}` (고정 위치).
- 안전 영역 확인: `python3 -I .claude/skills/words-reel/scripts/safe-check.py 미리보기.png 확인.jpg`

## 글씨체 주의

한글 세리프는 글자 묶음별로 나눠 받아져서, 늦게 받아지면 다른 글씨체로 찍힌다. 템플릿이 그리기 전에 화면에 쓸 글자를 미리 받아둔다(`useFontsReady`). 새 글씨체를 쓰려면 `npm i @fontsource/...`로 설치하고 `src/WordsReel.jsx`의 `FONTS`와 import에 추가.
