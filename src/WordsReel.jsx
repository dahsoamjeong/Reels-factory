import React from 'react';
import {AbsoluteFill, OffthreadVideo, Freeze, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {BRAND} from './Reel';

// 단어 바뀜 릴스 (궁금증형)
// 1) 질문 제목만 크게 → 2) 참여자가 말하는 한 단어가 하나씩 떴다 사라짐
// → 3) 마지막에 "전 단어"와 "후 단어"를 한 화면에 모으고 댓글 유도
const fontCss = `
@font-face{font-family:Pretendard;font-weight:500;src:url(${staticFile('fonts/Pretendard-Medium.woff2')})}
@font-face{font-family:Pretendard;font-weight:700;src:url(${staticFile('fonts/Pretendard-Bold.woff2')})}
@font-face{font-family:Pretendard;font-weight:800 900;src:url(${staticFile('fonts/Pretendard-Black.woff2')})}
`;
const shadow = '0 2px 8px rgba(0,0,0,.45), 0 6px 30px rgba(0,0,0,.35)';
const Dot = () => <span style={{display: 'inline-block', width: '0.16em', height: '0.16em', borderRadius: '50%', background: BRAND.red, marginLeft: '0.05em'}} />;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};

export const WordsReel = ({
  video, videoSec,      // 원본 길이(초). 그 뒤는 마지막 장면을 멈춰서 마무리 화면에 씀
  pov = 'pov:', title = '', words = [], before = [], cta = '',
  afterLines,           // 마무리 화면에서 '수업 후' 단어 줄 나누기 (예: [["시원하다","신났다"],[...]])
  introEnd = 2.5,       // 큰 제목이 작아지며 위로 올라가는 시각
  endAt,                // 마무리 화면 시작 시각
  blur = 4, dim = 0.22, // 영상 전체에 얇게 까는 블러·어둡기
  sideMargin = 80,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const videoFrames = Math.round(videoSec * fps);

  // 제목: 처음엔 화면 가운데 크게, introEnd에 위쪽 작은 제목으로
  const k = interpolate(t, [introEnd, introEnd + 0.5], [0, 1], clamp);
  const titleIn = spring({frame, fps, config: {damping: 16}});
  const ending = t >= endAt;
  const endK = spring({frame: frame - Math.round(endAt * fps), fps, config: {damping: 16}});

  const cur = !ending ? [...words].reverse().find((w) => t >= w.t) : null;
  const next = cur ? words[words.indexOf(cur) + 1] : null;
  const curIn = cur ? spring({frame: frame - Math.round(cur.t * fps), fps, config: {damping: 12, stiffness: 170}}) : 0;
  const nextT = next ? next.t : endAt;
  const curOut = cur ? interpolate(t, [nextT - 0.2, nextT], [1, 0], clamp) : 0;

  const vid = <OffthreadVideo src={staticFile(video)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />;
  return (
    <AbsoluteFill style={{background: '#000', fontFamily: 'Pretendard, sans-serif', color: '#fff'}}>
      <style>{fontCss}</style>
      <AbsoluteFill style={{filter: `blur(${blur}px)`, transform: 'scale(1.03)'}}>
        {frame < videoFrames ? vid : <Freeze frame={videoFrames - 1}><OffthreadVideo muted src={staticFile(video)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Freeze>}
      </AbsoluteFill>
      <AbsoluteFill style={{background: `rgba(0,0,0,${dim + (ending ? 0.25 * endK : 0)})`}} />

      {/* 제목 */}
      <div style={{position: 'absolute', left: sideMargin, right: sideMargin, textAlign: 'center',
        top: interpolate(k, [0, 1], [640, 270]), opacity: ending ? 1 - endK : titleIn,
        transform: `scale(${interpolate(k, [0, 1], [1, 0.62])})`, transformOrigin: '50% 0'}}>
        <div style={{fontWeight: 700, fontSize: 52, letterSpacing: '-0.01em', opacity: 0.9, textShadow: shadow}}>{pov}</div>
        <div style={{marginTop: 14, fontWeight: 900, fontSize: 92, lineHeight: 1.18, letterSpacing: '-0.045em', textShadow: shadow}}>
          {title.split('\n').map((l, i, a) => <div key={i}>{l}{i === a.length - 1 && <Dot />}</div>)}
        </div>
      </div>

      {/* 지금 말하는 한 단어 */}
      {cur && (
        <div style={{position: 'absolute', top: 860, left: sideMargin, right: sideMargin, textAlign: 'center',
          fontWeight: 900, fontSize: 150, letterSpacing: '-0.05em', textShadow: shadow, whiteSpace: 'nowrap',
          opacity: Math.min(curIn, curOut), transform: `translateY(${(1 - curIn) * 50}px) scale(${0.88 + 0.12 * curIn})`}}>
          {cur.text}<Dot />
        </div>
      )}

      {/* 마무리: 전 → 후 */}
      {ending && (
        <div style={{position: 'absolute', top: 470, left: sideMargin, right: sideMargin, textAlign: 'center', opacity: endK,
          transform: `translateY(${(1 - endK) * 40}px)`, textShadow: shadow}}>
          <div style={{fontWeight: 700, fontSize: 42, opacity: 0.75}}>수업 전</div>
          <div style={{marginTop: 10, fontWeight: 800, fontSize: 64, letterSpacing: '-0.04em', opacity: 0.6,
            textDecoration: 'line-through', textDecorationColor: BRAND.red, textDecorationThickness: 6}}>{before.join(' · ')}</div>
          <div style={{marginTop: 70, fontWeight: 700, fontSize: 42, opacity: 0.85}}>수업 후</div>
          <div style={{marginTop: 14, fontWeight: 900, fontSize: 70, lineHeight: 1.32, letterSpacing: '-0.04em'}}>
            {(afterLines || [words.map((w) => w.text)]).map((l, i) => <div key={i}>{l.join(' · ')}</div>)}
          </div>
          {cta && <div style={{marginTop: 90, fontWeight: 800, fontSize: 52, letterSpacing: '-0.03em'}}>{cta}<Dot /></div>}
        </div>
      )}
    </AbsoluteFill>
  );
};
