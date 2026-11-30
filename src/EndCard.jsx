import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {BRAND, fontCss, Dot} from './Reel';

// 마지막 장면용 카드: 가로 사진을 자르지 않고 가운데에 두고, 위아래에 문구
export const EndCard = ({image, bg = '#e9e4dc', ink = '#1a1a1a', topSmall, topBig, bottomBig, bottomSmall, photoTop = 590, topBigSize = 76, bottomBigSize = 58}) => (
  <AbsoluteFill style={{background: bg, fontFamily: 'Pretendard'}}>
    <style>{fontCss}</style>
    <div style={{position: 'absolute', top: 345, left: 70, right: 70, textAlign: 'center', color: ink}}>
      <Img src={staticFile(BRAND.logoBlack)} style={{height: 26, width: 'auto', marginBottom: 26}} />
      {topSmall && <div style={{fontWeight: 700, fontSize: 40, opacity: 0.75, marginBottom: 14}}>{topSmall}</div>}
      <div style={{fontWeight: 900, fontSize: topBigSize, lineHeight: 1.15, letterSpacing: '-0.02em', whiteSpace: 'pre-line'}}>{topBig}</div>
    </div>
    <Img src={staticFile(image)} style={{position: 'absolute', top: photoTop, left: 0, width: 1080, height: 'auto'}} />
    <div style={{position: 'absolute', top: photoTop + 745, left: 70, right: 70, textAlign: 'center', color: ink}}>
      <div style={{fontWeight: 900, fontSize: bottomBigSize, lineHeight: 1.1, letterSpacing: '-0.02em', whiteSpace: 'pre-line'}}>{bottomBig}<Dot /></div>
      {bottomSmall && <div style={{fontWeight: 700, fontSize: 38, opacity: 0.75, marginTop: 16, whiteSpace: 'pre-line'}}>{bottomSmall}</div>}
    </div>
  </AbsoluteFill>
);
