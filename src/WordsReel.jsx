import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Freeze, Sequence, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate, delayRender, continueRender} from 'remotion';
import {BRAND} from './Reel';
import '@fontsource/playfair-display/500.css';
import '@fontsource/playfair-display/700.css';
import '@fontsource/playfair-display/500-italic.css';
import '@fontsource/playfair-display/700-italic.css';
import '@fontsource/noto-serif-kr/500.css';
import '@fontsource/noto-serif-kr/700.css';
import '@fontsource/noto-serif-kr/900.css';

// 글씨 스타일 (조각의 font 값)
//  - 없음: Pretendard 굵은 고딕 (단어 바뀜 기본)
//  - 'serif': 잡지 느낌 세리프 (영어 Playfair Display + 한글 Noto Serif KR). 줄을 바짝 붙여 겹치게 쓰는 용도
//  - 'caps': 글자 사이를 넓게 띄운 작은 고딕 대문자 (예: O F  M Y  L I F E)
//  - 'sub': 일반 대사용 작은 세리프 한 줄 (화면 위/아래 가운데)
const FONTS = {
  serif: {fontFamily: '"Playfair Display", "Noto Serif KR", serif', fontWeight: 500, letterSpacing: '-0.035em', lineHeight: 0.86},
  caps: {fontFamily: 'Pretendard, sans-serif', fontWeight: 600, letterSpacing: '0.42em', paddingLeft: '0.42em', textTransform: 'uppercase'},
  sub: {fontFamily: '"Playfair Display", "Noto Serif KR", serif', fontWeight: 500, letterSpacing: '-0.01em'},
};

// 단어 바뀜 릴스 (키네틱 타이포)
// 큰 글씨를 한 덩어리씩, 장면마다 다른 자리·다른 크기로 띄우는 형식.
// scenes: [{start, end, pieces: [{text, x, y, size, delay, align, strike, dim}]}]
//  - x: 왼쪽 기준 px. align: 'right'면 x는 오른쪽 여백(px)
//  - delay: 장면 시작 후 그 조각이 나타나는 시각(초)
//  - image: 글씨 대신 이미지(로고 등). width로 크기, align:'center'면 가운데
const fontCss = `
@font-face{font-family:Pretendard;font-weight:700;src:url(${staticFile('fonts/Pretendard-Bold.woff2')})}
@font-face{font-family:Pretendard;font-weight:800 900;src:url(${staticFile('fonts/Pretendard-Black.woff2')})}
`;

// 소밍랩 로고: 항상 같은 자리에 고정 (사용자가 정한 위치: 가운데, 폭 347, 위쪽 y 1580).
// 더 아래로 내리면 인스타그램 화면 글씨에 가려짐. 쓸 때는 조각에 {"logo": true}만 넣으면 됨
export const LOGO = {image: 'brand/logo-white-full.png', width: 347, y: 1580, align: 'center'};

// 한글 세리프는 글자 묶음별로 나눠 내려받기 때문에, 화면에 쓸 글자를 미리 받아둔 뒤 그리기 시작
const useFontsReady = (pieces) => {
  const [handle] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    const jobs = [];
    for (const p of pieces) {
      if (!p.text) continue;
      const f = FONTS[p.font] || {fontFamily: 'Pretendard, sans-serif', fontWeight: 800};
      const w = p.weight || f.fontWeight;
      jobs.push(document.fonts.load(`${p.italic ? 'italic ' : ''}${w} 40px ${f.fontFamily}`, p.text));
    }
    Promise.all(jobs).catch(() => {}).then(() => document.fonts.ready).then(() => continueRender(handle));
  }, []);
};

export const Piece = ({p: p0, start, frame, fps, squeeze}) => {
  const p = p0.logo ? {...p0, ...LOGO} : p0;
  const at = Math.round((start + (p.delay || 0)) * fps);
  if (frame < at) return null;
  const k = spring({frame: frame - at, fps, config: {damping: 12, stiffness: 220, mass: 0.6}});
  const right = p.align === 'right';
  return (
    <div style={{position: 'absolute', top: p.y, ...(p.align === 'center' ? {left: 0, right: 0, display: 'flex', justifyContent: 'center'} : right ? {right: p.x} : {left: p.x}),
      transformOrigin: p.align === 'center' ? '50% 0' : right ? '100% 0' : '0 0',
      transform: p.image ? `scale(${0.85 + 0.15 * k})` : p.font ? `scale(${0.92 + 0.08 * k})` : `scale(${squeeze[0] * (0.7 + 0.3 * k)}, ${squeeze[1] * (0.7 + 0.3 * k)})`, opacity: Math.min(1, k * 1.4) * (p.dim ? 0.55 : 1),
      color: p.color, fontWeight: p.weight || 800, fontSize: p.size, lineHeight: 1, letterSpacing: '-0.02em', whiteSpace: 'nowrap',
      textShadow: '0 2px 14px rgba(0,0,0,.28)', ...(FONTS[p.font] || {}), ...(p.font && p.weight ? {fontWeight: p.weight} : {}), ...(p.italic ? {fontStyle: 'italic'} : {})}}>
      {p.image ? <Img src={staticFile(p.image)} style={{width: p.width, display: 'block'}} /> : p.text}
      {p.strike && <div style={{position: 'absolute', left: '-3%', right: '-3%', top: '52%', height: Math.max(6, p.size * 0.07), background: BRAND.red}} />}
    </div>
  );
};

export const WordsReel = ({
  video, videoSec,      // 원본 길이(초). 그 뒤는 마지막 장면을 멈춰서 씀
  scenes = [],
  blur = 4, dim = 0.22, // 영상 전체에 얇게 까는 블러·어둡기
  squeeze = [0.86, 1.12], // 글자를 살짝 좁고 길쭉하게 (참고 영상 느낌)
  shadeTop = 0, shadeTopEnd = 900, // 위쪽만 어둡게 (밝은 배경에서 흰 글씨가 잘 보이게)
  introImage, introSec = 0,       // 맨 앞에 잠깐 보여줄 사진 (예: 지난 편 표지). 영상은 그 뒤에 시작
  muted = false,                  // 원래 소리 빼기 (소리를 나중에 따로 입힐 때)
  shadeBottom = 0,                // 아래쪽만 어둡게 (아래에 둔 영어 줄이 잘 보이게)
  punches = [],                   // 에너지 효과: [{t, scale, shake, flash}] t초에 화면 확대·흔들림·하얀 번쩍임
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  useFontsReady(scenes.flatMap((s) => s.pieces));
  const t = frame / fps;
  const introFrames = introImage ? Math.round(introSec * fps) : 0;
  const videoFrames = Math.round(videoSec * fps);
  const vf = frame - introFrames;
  const scene = scenes.find((s) => t >= s.start && t < s.end);
  // 에너지 효과 계산
  let zoom = 1, dx = 0, dy = 0, rot = 0, flash = 0;
  for (const pu of punches) {
    const dt = t - pu.t;
    if (dt < 0 || dt > 0.6) continue;
    const k = Math.exp(-dt * 9);
    zoom += (pu.scale ?? 0.12) * k;
    if (pu.shake) { const a = 28 * Math.exp(-dt * 7); dx += a * Math.sin(dt * 95); dy += a * 0.6 * Math.cos(dt * 120); rot += 1.6 * Math.exp(-dt * 7) * Math.sin(dt * 80); }
    if (pu.flash) flash = Math.max(flash, Math.max(0, 1 - dt / 0.28) * 0.85);
  }
  const src = staticFile(video);
  return (
    <AbsoluteFill style={{background: '#000', fontFamily: 'Pretendard, sans-serif', color: '#fff'}}>
      <style>{fontCss}</style>
      {vf >= 0 && <AbsoluteFill style={{filter: blur ? `blur(${blur}px)` : undefined, transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${(blur ? 1.03 : 1) * zoom})`}}>
        {vf < videoFrames
          ? <Sequence from={introFrames}><OffthreadVideo muted={muted} src={src} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Sequence>
          : <Freeze frame={videoFrames - 1}><OffthreadVideo muted src={src} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Freeze>}
      </AbsoluteFill>}
      {vf < 0 && <Img src={staticFile(introImage)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover',
        transform: `scale(${interpolate(frame, [0, introFrames], [1.0, 1.06])})`}} />}
      <AbsoluteFill style={{background: `rgba(0,0,0,${dim})`}} />
      {shadeBottom > 0 && <AbsoluteFill style={{background: `linear-gradient(to bottom, rgba(0,0,0,0) 1250px, rgba(0,0,0,${shadeBottom}) 1620px, rgba(0,0,0,${shadeBottom}) 1920px)`}} />}
      {shadeTop > 0 && <AbsoluteFill style={{background: `linear-gradient(to bottom, rgba(0,0,0,${shadeTop}) 0, rgba(0,0,0,${shadeTop * 0.7}) ${shadeTopEnd * 0.6}px, rgba(0,0,0,0) ${shadeTopEnd}px)`}} />}
      {flash > 0 && <AbsoluteFill style={{background: `rgba(255,255,255,${flash})`}} />}
      {scene && scene.pieces.map((p, i) => <Piece key={`${scene.start}-${i}`} p={p} start={scene.start} frame={frame} fps={fps} squeeze={squeeze} />)}
    </AbsoluteFill>
  );
};

// 표지(썸네일): 사진 위에 같은 글씨 스타일로 제목 조각을 배치
export const WordsCover = ({image, imagePosition = '43% 50%', pieces = [], shadeTop = 0.45, shadeBottom = 0.4, shadeTopEnd = 680, brightness = 1, squeeze = [0.86, 1.12]}) => { useFontsReady(pieces); return (
  <AbsoluteFill style={{background: '#000', fontFamily: 'Pretendard, sans-serif', color: '#fff'}}>
    <style>{fontCss}</style>
    <Img src={staticFile(image)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: imagePosition, filter: `brightness(${brightness})`}} />
    <AbsoluteFill style={{background: `linear-gradient(to bottom, rgba(0,0,0,${shadeTop}) 0, rgba(0,0,0,${shadeTop * 0.75}) ${shadeTopEnd - 200}px, rgba(0,0,0,0) ${shadeTopEnd}px, rgba(0,0,0,0) 1200px, rgba(0,0,0,${shadeBottom}) 1560px)`}} />
    {pieces.map((p, i) => <Piece key={i} p={{...p, delay: 0}} start={0} frame={60} fps={30} squeeze={squeeze} />)}
  </AbsoluteFill>
); };
