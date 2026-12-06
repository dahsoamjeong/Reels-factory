import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {BRAND} from './Reel';

// 단어 바뀜 릴스: "걱정 · 긴장 · 스트레스"가 지워지고,
// 참여자가 말하는 한 단어가 하나씩 쌓이는 형식 (POV: 수업 끝나고 한 단어 정리)
const fontCss = `
@font-face{font-family:Pretendard;font-weight:500;src:url(${staticFile('fonts/Pretendard-Medium.woff2')})}
@font-face{font-family:Pretendard;font-weight:700;src:url(${staticFile('fonts/Pretendard-Bold.woff2')})}
@font-face{font-family:Pretendard;font-weight:800 900;src:url(${staticFile('fonts/Pretendard-Black.woff2')})}
`;
const shadow = '0 2px 6px rgba(0,0,0,.55), 0 4px 24px rgba(0,0,0,.45)';

export const WordsReel = ({
  video, title, before = [], words = [],
  strikeAt,             // 지우는 줄이 그어지는 시각(초). 없으면 첫 단어 시각
  top = 260,            // 제목 위치(px). Instagram 위쪽 메뉴(약 220px) 아래
  popY = 1240,          // 크게 뜨는 단어 위치(px)
  sideMargin = 70,      // 양옆 여백: 휴대폰에 따라 양옆이 잘려 보여서
  titleSize = 58, chipSize = 44, popSize = 120,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const sAt = strikeAt ?? (words[0] ? words[0].t : 0);
  const strike = interpolate(t, [sAt - 0.1, sAt + 0.35], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const shown = words.filter((w) => t >= w.t);
  const cur = shown[shown.length - 1];
  const curIn = cur ? spring({frame: frame - Math.round(cur.t * fps), fps, config: {damping: 13, stiffness: 180}}) : 0;
  const next = cur ? words[words.indexOf(cur) + 1] : null;
  const curOut = cur && next ? interpolate(t, [next.t - 0.15, next.t], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;

  return (
    <AbsoluteFill style={{background: '#000', fontFamily: 'Pretendard, sans-serif', color: '#fff'}}>
      <style>{fontCss}</style>
      <OffthreadVideo src={staticFile(video)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      {/* 위쪽 글씨가 잘 읽히도록 살짝 어둡게 */}
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(0,0,0,.55) 0, rgba(0,0,0,.35) 620px, rgba(0,0,0,0) 900px)'}} />

      <div style={{position: 'absolute', top, left: sideMargin, right: sideMargin}}>
        <div style={{display: 'inline-block', background: BRAND.black, padding: '16px 28px 18px',
          fontWeight: 900, fontSize: titleSize, letterSpacing: '-0.04em', lineHeight: 1.2}}>{title}</div>

        {/* 바뀌기 전 단어: 빨간 줄로 지워짐 */}
        <div style={{marginTop: 26, display: 'inline-block', position: 'relative', fontWeight: 800, fontSize: chipSize + 4,
          letterSpacing: '-0.03em', textShadow: shadow, opacity: 1 - strike * 0.45}}>
          {before.join(' · ')}
          <div style={{position: 'absolute', left: -6, top: '54%', height: 7, borderRadius: 4, background: BRAND.red,
            width: `calc(${strike * 100}% + ${strike * 12}px)`}} />
        </div>

        {/* 바뀐 단어들이 하나씩 쌓임 */}
        <div style={{marginTop: 22, display: 'flex', flexWrap: 'wrap', gap: '14px 14px'}}>
          {shown.map((w, i) => {
            const k = spring({frame: frame - Math.round(w.t * fps), fps, config: {damping: 14, stiffness: 200}});
            return (
              <div key={i} style={{background: 'rgba(255,255,255,.94)', color: BRAND.black, borderRadius: 999,
                padding: '8px 24px 10px', fontWeight: 800, fontSize: chipSize, letterSpacing: '-0.03em',
                transform: `scale(${0.6 + 0.4 * k})`, opacity: k}}>{w.text}</div>
            );
          })}
        </div>
      </div>

      {/* 지금 말하는 단어를 크게 */}
      {cur && (
        <div style={{position: 'absolute', top: popY, left: sideMargin, right: sideMargin, textAlign: 'center',
          fontWeight: 900, fontSize: popSize, letterSpacing: '-0.05em', textShadow: shadow, whiteSpace: 'nowrap',
          opacity: curOut, transform: `translateY(${(1 - curIn) * 40}px) scale(${0.85 + 0.15 * curIn})`}}>
          {cur.text}
          <span style={{display: 'inline-block', width: '0.16em', height: '0.16em', borderRadius: '50%', background: BRAND.red, marginLeft: '0.05em'}} />
        </div>
      )}
    </AbsoluteFill>
  );
};
