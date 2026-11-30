import React from 'react';
import {
  AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame,
  useVideoConfig, interpolate, spring,
} from 'remotion';
import '@fontsource/do-hyeon/400.css';
import '@fontsource/oswald/400.css';
import '@fontsource/nanum-myeongjo/400.css';
import '@fontsource/nanum-myeongjo/700.css';
import '@fontsource/nanum-myeongjo/800.css';

// ── 브랜드 설정 (여기만 바꾸면 모든 영상에 적용) ──────────────
export const BRAND = {
  red: '#CD2E1D',      // 로고 점 색
  black: '#0A0A0A',
  white: '#FFFFFF',
  name: 'SOAMING LAB',
  logoWhite: 'brand/logo-white.png',
  logoBlack: 'brand/logo-black.png',
};

// ── 스타일 A(클린 랩) / B(에디토리얼) ─────────────────────────
const STYLES = {
  A: {
    koFont: 'Pretendard', enFont: 'Pretendard',
    small: {fontWeight: 700, fontSize: 44, letterSpacing: '-0.03em'},
    big: {fontWeight: 900, fontSize: 76, letterSpacing: '-0.04em', lineHeight: 1.12},
    en: {fontWeight: 500, fontSize: 32, marginTop: 14},
    pop: {fontWeight: 900, fontSize: 200, letterSpacing: '-0.06em'},
    scatter: {fontWeight: 800, fontSize: 50, letterSpacing: '-0.03em'},
  },
  B: {
    koFont: 'Pretendard', enFont: 'Oswald', tagWeight: 800,
    small: {fontWeight: 700, fontSize: 46, letterSpacing: '-0.03em'},
    big: {fontWeight: 900, fontSize: 80, letterSpacing: '-0.04em', lineHeight: 1.1},
    en: {fontSize: 36, marginTop: 12},
    pop: {fontWeight: 900, fontSize: 200, letterSpacing: '-0.06em'},
    scatter: {fontWeight: 800, fontSize: 50, letterSpacing: '-0.03em'},
  },
};

// ── 글꼴 바꾸기: 설정 파일에 "font": "pretendard" | "myeongjo" | "dohyeon" ──
const FONTS = {
  pretendard: {koFont: 'Pretendard', weights: {small: 700, big: 900, pop: 900, scatter: 800, tag: 900}},
  myeongjo: {koFont: '"Nanum Myeongjo"', enFont: '"Nanum Myeongjo"', weights: {small: 700, big: 800, pop: 800, scatter: 800, tag: 800}},
  dohyeon: {koFont: '"Do Hyeon"', weights: {small: 400, big: 400, pop: 400, scatter: 400, tag: 400}},
};
const withFont = (st, font) => {
  const f = FONTS[font];
  if (!f) return st;
  const w = f.weights;
  return {
    ...st, koFont: f.koFont, enFont: f.enFont || st.enFont, tagWeight: w.tag,
    small: {...st.small, fontWeight: w.small}, big: {...st.big, fontWeight: w.big},
    pop: {...st.pop, fontWeight: w.pop}, scatter: {...st.scatter, fontWeight: w.scatter},
  };
};

// 포인트 글꼴: 자막 한 줄이나 강조 단어에 "font": "myeongjo"를 붙이면 그 부분만 바뀜
// (작은 줄·영어 번역은 읽기 쉽게 항상 기본 글꼴 유지)
const ACCENT = {
  myeongjo: {fontFamily: '"Nanum Myeongjo"', fontWeight: 800, letterSpacing: '-0.02em',
    textShadow: '0 2px 3px rgba(0,0,0,.55), 0 3px 18px rgba(0,0,0,.6)'},
  dohyeon: {fontFamily: '"Do Hyeon"', fontWeight: 400, letterSpacing: '0'},
};
const accent = (font) => ACCENT[font] || {};

export const fontCss = `
@font-face{font-family:Pretendard;font-weight:500;src:url(${staticFile('fonts/Pretendard-Medium.woff2')})}
@font-face{font-family:Pretendard;font-weight:700;src:url(${staticFile('fonts/Pretendard-Bold.woff2')})}
@font-face{font-family:Pretendard;font-weight:800 900;src:url(${staticFile('fonts/Pretendard-Black.woff2')})}
@font-face{font-family:ArchivoBlack;src:url(${staticFile('fonts/ArchivoBlack.woff2')})}
`;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};

// 마지막 단어와 빨간 점이 줄바꿈으로 떨어지지 않게 묶음
// {{단어}} 로 감싼 부분은 빨간색으로 강조
const parseHL = (text) => text.split(/(\{\{[^}]*\}\})/).filter(Boolean)
  .map((t) => t.startsWith('{{') ? {t: t.slice(2, -2), red: true} : {t, red: false});
const Seg = ({t, red}) => red ? <span style={{color: BRAND.red}}>{t}</span> : <>{t}</>;
export const HL = ({text}) => <>{parseHL(text).map((g, i) => <Seg key={i} {...g} />)}</>;

const WithDot = ({text}) => {
  const segs = parseHL(text);
  const plain = segs.map((g) => g.t).join('');
  if (/[?!…]$/.test(plain)) return <HL text={text} />; // 물음표·느낌표 뒤에는 점 생략
  const last = segs[segs.length - 1];
  const i = Math.max(last.t.lastIndexOf(' '), last.t.lastIndexOf('\n')); // 직접 넣은 줄바꿈도 단어 경계로
  return <>{segs.slice(0, -1).map((g, k) => <Seg key={k} {...g} />)}
    {i >= 0 ? <Seg t={last.t.slice(0, i + 1)} red={last.red} /> : null}
    <span style={{whiteSpace: 'nowrap'}}><Seg t={last.t.slice(i + 1)} red={last.red} /><Dot /></span></>;
};

export const Dot = () => (
  <span style={{
    display: 'inline-block', width: '0.22em', height: '0.22em', borderRadius: '50%',
    background: BRAND.red, marginLeft: '0.06em',
  }} />
);

// SOAMING LAB. 로고 (흰색 버전)
const Logo = ({height}) => (
  <Img src={staticFile(BRAND.logoWhite)} style={{height, width: 'auto', display: 'block'}} />
);

// 이름표 한 줄: [로고] | 시리즈 제목
const TagLine = ({title, fontSize, logoHeight, font}) => (
  <div style={{display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', color: BRAND.white}}>
    <Logo height={logoHeight} />
    <span style={{width: 2, height: fontSize * 0.8, background: 'rgba(255,255,255,.5)', margin: `0 ${fontSize * 0.45}px`}} />
    <span style={{fontFamily: font, fontWeight: 600, fontSize, letterSpacing: '-0.01em'}}>{title}</span>
  </div>
);

// 회차 제목: "Ep1. 기세와 에너지"
const epLabel = (episode, episodeTitle) =>
  episode ? `Ep${episode}.${episodeTitle ? ' ' + episodeTitle : ''}` : (episodeTitle || null);

// 화면 위쪽 시리즈 이름표
const SeriesTag = ({title, episode, episodeTitle, styleName, st}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 200}, durationInFrames: 12});
  const slide = interpolate(s, [0, 1], [-20, 0]);
  const ep = epLabel(episode, episodeTitle);
  const epStyle = {fontFamily: st.koFont, fontWeight: 700, fontSize: 36, letterSpacing: '-0.02em', color: BRAND.white};
  if (styleName === 'B') {
    return (
      <div style={{position: 'absolute', top: 150, left: 72, opacity: s, transform: `translateY(${slide}px)`,
        filter: 'drop-shadow(0 2px 8px rgba(0,0,0,.5))'}}>
        <div style={{paddingBottom: 14, borderBottom: `6px solid ${BRAND.red}`, display: 'inline-block'}}>
          <TagLine title={title} fontSize={40} logoHeight={30} font={st.koFont} />
        </div>
        {ep && <div style={{...epStyle, marginTop: 18}}>{ep}</div>}
      </div>
    );
  }
  return (
    <div style={{
      position: 'absolute', top: 150, left: '50%',
      transform: `translateX(-50%) translateY(${slide}px)`,
      opacity: s, background: BRAND.black, padding: '26px 40px',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
    }}>
      <TagLine title={title} fontSize={38} logoHeight={29} font={st.koFont} />
      {ep && <div style={{...epStyle, fontSize: 32, marginTop: 12, opacity: 0.85}}>{ep}</div>}
    </div>
  );
};

// 제목 박스 (말하는 영상용): 맨 위 검은 박스 안에 영어 제목 + 한국어 제목
export const TitleBox = ({en, ko, top = 290, hideAfter, series}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  // hideAfter(초)를 주면 그 시간 뒤 0.5초 동안 스르륵 사라짐 (머리를 가리지 않게)
  const o = hideAfter
    ? interpolate(frame, [0, 8, hideAfter * fps, (hideAfter + 0.5) * fps], [0, 1, 1, 0], clamp)
    : interpolate(frame, [0, 8], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div style={{background: BRAND.black, padding: '18px 36px 20px', textAlign: 'center', maxWidth: 960}}>
        {series && <div style={{fontFamily: 'Pretendard', fontWeight: 700, fontSize: 28, letterSpacing: '0.01em', color: BRAND.red, marginBottom: 6}}>{series}</div>}
        {en && <div style={{fontFamily: 'Pretendard', fontWeight: 900, fontSize: Math.min(54, Math.floor(1700 / Math.max(1, en.length))), letterSpacing: '-0.02em', color: BRAND.white, lineHeight: 1.12, whiteSpace: 'nowrap'}}>{en}</div>}
        {ko && <div style={{fontFamily: 'Pretendard', fontWeight: 800, fontSize: 50, letterSpacing: '-0.03em', color: BRAND.white, lineHeight: 1.2, marginTop: 4}}>{ko}{/[?!]$/.test(ko) ? null : <Dot />}</div>}
      </div>
      <Img src={staticFile(BRAND.logoWhite)} style={{position: 'absolute', top: '100%', marginTop: 22, height: 26, width: 'auto',
        filter: 'drop-shadow(0 2px 6px rgba(0,0,0,.55))'}} />
    </div>
  );
};

// 기본 자막: 작은 줄 + 큰 줄 + 영어 번역
const Caption = ({small, big, en, sub, font, dot = true, durationInFrames, st, width = 900, top = 1130}) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 6], [0, 1], clamp);
  const exit = interpolate(frame, [durationInFrames - 4, durationInFrames], [1, 0], clamp);
  return (
    <div style={{
      position: 'absolute', left: 72, top, width, color: BRAND.white,
      textShadow: '0 2px 4px rgba(0,0,0,.5), 0 2px 16px rgba(0,0,0,.6)', wordBreak: 'keep-all', whiteSpace: 'pre-line',
      opacity: enter * exit, transform: `translateY(${interpolate(enter, [0, 1], [18, 0])}px)`,
    }}>
      {small && <div style={{fontFamily: st.koFont, ...st.small, opacity: 0.95}}><HL text={small} /></div>}
      <div style={{fontFamily: st.koFont, ...st.big, ...accent(font)}}>{dot ? <WithDot text={big} /> : <HL text={big} />}</div>
      {sub && <div style={{fontFamily: st.koFont, ...st.small, fontSize: 40, opacity: 0.92, marginTop: 8}}><HL text={sub} /></div>}
      {en && <div style={{fontFamily: st.enFont, ...st.en, opacity: 0.85}}>{en}</div>}
    </div>
  );
};

// 강조 1: 큰 단어가 화면 가운데에 튀어나옴
const Pop = ({text, font, durationInFrames, st}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 12, stiffness: 180}});
  const exit = interpolate(frame, [durationInFrames - 5, durationInFrames], [1, 0], clamp);
  return (
    <div style={{
      position: 'absolute', top: 760, left: 0, right: 0, textAlign: 'center',
      fontFamily: st.koFont, ...st.pop, color: BRAND.white,
      textShadow: '0 6px 30px rgba(0,0,0,.4)', opacity: Math.min(s, 1) * exit,
      transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`,
      ...accent(font),
    }}><WithDot text={text} /></div>
  );
};

// 강조 2: 짧은 문구들이 화면 곳곳에 차례로 떠오름 (흰색/빨강 번갈아)
const SPOTS = [[640, 470], [90, 640], [560, 820], [150, 960], [600, 380], [110, 520]];
const Scatter = ({texts, font, durationInFrames, st}) => {
  const frame = useCurrentFrame();
  const exit = interpolate(frame, [durationInFrames - 5, durationInFrames], [1, 0], clamp);
  return (
    <>
      {texts.map((t, i) => {
        const appear = interpolate(frame, [i * 6, i * 6 + 6], [0, 1], clamp);
        const [x, y] = SPOTS[i % SPOTS.length];
        return (
          <div key={i} style={{
            position: 'absolute', left: x, top: y, whiteSpace: 'nowrap',
            fontFamily: st.koFont, ...st.scatter, color: i % 2 ? BRAND.red : BRAND.white,
            textShadow: '0 2px 4px rgba(0,0,0,.6), 0 2px 16px rgba(0,0,0,.5)',
            opacity: appear * exit, transform: `translateY(${interpolate(appear, [0, 1], [12, 0])}px)`,
            ...accent(font),
          }}>{t}</div>
        );
      })}
    </>
  );
};

// 마지막 장면 문구: 위(천장 쪽)와 아래(다리 쪽)에 나눠서, 얼굴을 가리지 않게
// 문구 장면: 영상을 은은하게 어둡게 깔고, 표지와 같은 흰 명조 제목 + 작은 고딕 보조 문구
const EndText = ({pre, title, mid, title2, note, en, top = 350}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 10], [0, 1], clamp);
  const serif = {fontFamily: '"Nanum Myeongjo", serif', fontWeight: 800, fontSize: 84, lineHeight: 1.22, letterSpacing: '-0.03em', whiteSpace: 'pre-line'};
  const small = {fontFamily: 'Pretendard', fontWeight: 600, fontSize: 38, letterSpacing: '-0.01em', opacity: 0.92};
  const sh = '0 2px 6px rgba(0,0,0,.45), 0 6px 30px rgba(0,0,0,.45)';
  return (
    <AbsoluteFill style={{opacity: o}}>
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(0,0,0,.62) 0, rgba(0,0,0,.5) 45%, rgba(0,0,0,.2) 75%, rgba(0,0,0,.35) 100%)'}} />
      <div style={{position: 'absolute', top, left: 60, right: 60, textAlign: 'center', color: BRAND.white, textShadow: sh}}>
        <Img src={staticFile(BRAND.logoWhite)} style={{height: 30, width: 'auto', marginBottom: 28, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,.5))'}} />
        {pre && <div style={{...small, marginBottom: 18}}>{pre}</div>}
        {title && <div style={serif}>{title}{title2 ? null : <Dot />}</div>}
        {mid && <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, margin: '34px 0 18px'}}>
          <span style={{width: 60, height: 2, background: 'rgba(255,255,255,.6)'}} />
          <span style={small}>{mid}</span>
          <span style={{width: 60, height: 2, background: 'rgba(255,255,255,.6)'}} />
        </div>}
        {title2 && <div style={serif}>{title2}<Dot /></div>}
        {note && <div style={{...small, marginTop: 30, whiteSpace: 'pre-line', lineHeight: 1.45}}>{note}</div>}
        {en && <div style={{fontFamily: 'Pretendard', fontWeight: 500, fontSize: 32, marginTop: 14, opacity: 0.8, whiteSpace: 'pre-line'}}>{en}</div>}
      </div>
    </AbsoluteFill>
  );
};

export const Reel = ({video, style = 'A', font, seriesTitle, episode, episodeTitle, titleBox, captionWidth = 900, captionTop, captions = [], pops = [], hideTag, overlayEnd, credit, endText, textCards = []}) => {
  const {fps} = useVideoConfig();
  const st = withFont(STYLES[style] || STYLES.A, font);
  const f = (sec) => Math.round(sec * fps);
  return (
    <AbsoluteFill style={{background: '#000', fontFamily: 'Pretendard, sans-serif'}}>
      <style>{fontCss}</style>
      <OffthreadVideo src={staticFile(video)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      {/* overlayEnd(초)를 주면 그 시점까지만 자막용 그늘을 깔고 이후(마지막 카드 등)는 원본 그대로 */}
      <Sequence durationInFrames={overlayEnd ? f(overlayEnd) : undefined} layout="none">
        <AbsoluteFill style={{background: 'linear-gradient(to bottom,rgba(0,0,0,.5) 0,rgba(0,0,0,.2) 12%,rgba(0,0,0,0) 22%,rgba(0,0,0,0) 45%,rgba(0,0,0,.5) 60%,rgba(0,0,0,.55) 80%,rgba(0,0,0,.3) 100%)'}} />
      </Sequence>
      {credit && (
        <Sequence from={f(credit.from || 0)} durationInFrames={credit.until ? f(credit.until - (credit.from || 0)) : undefined} layout="none">
          <div style={{position: 'absolute', top: credit.top || 342, left: 60, right: 60, textAlign: 'center', color: BRAND.white,
            fontFamily: 'Pretendard', fontWeight: 700, fontSize: credit.size || 26, lineHeight: 1.35, whiteSpace: 'pre-line'}}>
            <span style={{display: 'inline-block', background: 'rgba(10,10,10,.6)', padding: '8px 22px 10px', borderRadius: 10}}>{credit.text}</span>
          </div>
        </Sequence>
      )}
      {[...(endText ? [endText] : []), ...textCards].map((t, i) => (
        <Sequence key={'t' + i} from={f(t.start)} durationInFrames={t.end ? f(t.end - t.start) : undefined} layout="none">
          <EndText {...t} />
        </Sequence>
      ))}
      {hideTag ? null : titleBox ? <Sequence from={f(titleBox.from || 0)} layout="none"><TitleBox {...titleBox} /></Sequence> : <SeriesTag title={seriesTitle} episode={episode} episodeTitle={episodeTitle} styleName={style} st={st} />}
      {pops.map((p, i) => {
        const d = f(p.end - p.start);
        return (
          <Sequence key={'p' + i} from={f(p.start)} durationInFrames={d} layout="none">
            {p.scatter
              ? <Scatter texts={p.scatter} font={p.font} durationInFrames={d} st={st} />
              : <Pop text={p.text} font={p.font} durationInFrames={d} st={st} />}
          </Sequence>
        );
      })}
      {captions.map((c, i) => (
        <Sequence key={'c' + i} from={f(c.start)} durationInFrames={f(c.end - c.start)} layout="none">
          <Caption {...c} durationInFrames={f(c.end - c.start)} st={st} width={captionWidth} {...(captionTop ? {top: captionTop} : {})} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
