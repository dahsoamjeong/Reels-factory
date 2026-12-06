import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Freeze, Sequence, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {BRAND} from './Reel';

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

// 소밍랩 로고: 항상 같은 자리에 고정. 맨 위 제목 여백(236px)과 같은 만큼 아래에서 띄움
// (로고 높이 34px → 1920 - 236 - 34 = 1650). 쓸 때는 조각에 {"logo": true}만 넣으면 됨
export const TOP_MARGIN = 236;
export const LOGO = {image: 'brand/logo-white-full.png', width: 347, y: 1920 - TOP_MARGIN - 34, align: 'center'};

export const Piece = ({p: p0, start, frame, fps, squeeze}) => {
  const p = p0.logo ? {...p0, ...LOGO} : p0;
  const at = Math.round((start + (p.delay || 0)) * fps);
  if (frame < at) return null;
  const k = spring({frame: frame - at, fps, config: {damping: 12, stiffness: 220, mass: 0.6}});
  const right = p.align === 'right';
  return (
    <div style={{position: 'absolute', top: p.y, ...(p.align === 'center' ? {left: 0, right: 0, display: 'flex', justifyContent: 'center'} : right ? {right: p.x} : {left: p.x}),
      transformOrigin: p.align === 'center' ? '50% 0' : right ? '100% 0' : '0 0',
      transform: p.image ? `scale(${0.85 + 0.15 * k})` : `scale(${squeeze[0] * (0.7 + 0.3 * k)}, ${squeeze[1] * (0.7 + 0.3 * k)})`, opacity: Math.min(1, k * 1.4) * (p.dim ? 0.55 : 1),
      color: p.color, fontWeight: p.weight || 800, fontSize: p.size, lineHeight: 1, letterSpacing: '-0.02em', whiteSpace: 'nowrap',
      textShadow: '0 2px 14px rgba(0,0,0,.28)'}}>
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
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const introFrames = introImage ? Math.round(introSec * fps) : 0;
  const videoFrames = Math.round(videoSec * fps);
  const vf = frame - introFrames;
  const scene = scenes.find((s) => t >= s.start && t < s.end);
  const src = staticFile(video);
  return (
    <AbsoluteFill style={{background: '#000', fontFamily: 'Pretendard, sans-serif', color: '#fff'}}>
      <style>{fontCss}</style>
      {vf >= 0 && <AbsoluteFill style={{filter: blur ? `blur(${blur}px)` : undefined, transform: `scale(${blur ? 1.03 : 1})`}}>
        {vf < videoFrames
          ? <Sequence from={introFrames}><OffthreadVideo src={src} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Sequence>
          : <Freeze frame={videoFrames - 1}><OffthreadVideo muted src={src} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Freeze>}
      </AbsoluteFill>}
      {vf < 0 && <Img src={staticFile(introImage)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover',
        transform: `scale(${interpolate(frame, [0, introFrames], [1.0, 1.06])})`}} />}
      <AbsoluteFill style={{background: `rgba(0,0,0,${dim})`}} />
      {shadeTop > 0 && <AbsoluteFill style={{background: `linear-gradient(to bottom, rgba(0,0,0,${shadeTop}) 0, rgba(0,0,0,${shadeTop * 0.7}) ${shadeTopEnd * 0.6}px, rgba(0,0,0,0) ${shadeTopEnd}px)`}} />}
      {scene && scene.pieces.map((p, i) => <Piece key={`${scene.start}-${i}`} p={p} start={scene.start} frame={frame} fps={fps} squeeze={squeeze} />)}
    </AbsoluteFill>
  );
};

// 표지(썸네일): 사진 위에 같은 글씨 스타일로 제목 조각을 배치
export const WordsCover = ({image, imagePosition = '43% 50%', pieces = [], shadeTop = 0.45, shadeBottom = 0.4, shadeTopEnd = 680, brightness = 1, squeeze = [0.86, 1.12]}) => (
  <AbsoluteFill style={{background: '#000', fontFamily: 'Pretendard, sans-serif', color: '#fff'}}>
    <style>{fontCss}</style>
    <Img src={staticFile(image)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: imagePosition, filter: `brightness(${brightness})`}} />
    <AbsoluteFill style={{background: `linear-gradient(to bottom, rgba(0,0,0,${shadeTop}) 0, rgba(0,0,0,${shadeTop * 0.75}) ${shadeTopEnd - 200}px, rgba(0,0,0,0) ${shadeTopEnd}px, rgba(0,0,0,0) 1200px, rgba(0,0,0,${shadeBottom}) 1560px)`}} />
    {pieces.map((p, i) => <Piece key={i} p={{...p, delay: 0}} start={0} frame={60} fps={30} squeeze={squeeze} />)}
  </AbsoluteFill>
);
