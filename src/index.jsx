import React from 'react';
import {registerRoot, Composition, Still} from 'remotion';
import {Reel} from './Reel';
import {Cover} from './Cover';
import {Narration} from './Narration';
import {TalkCover} from './TalkCover';
import {ListReel} from './ListReel';
import {WordsReel, WordsCover} from './WordsReel';
import sample from '../episodes/sample.json';

const Root = () => (
  <>
  <Composition
    id="Reel" component={Reel} fps={30} width={1080} height={1920}
    durationInFrames={300} defaultProps={sample}
    calculateMetadata={({props}) => ({durationInFrames: Math.round(props.durationSec * 30)})}
  />
  <Composition id="Narration" component={Narration} fps={30} width={1080} height={1920}
    durationInFrames={300} defaultProps={{audio: 'narration.wav', durationSec: 10, seriesTitle: 'Move to Find Yourself', scenes: [], subtitles: []}}
    calculateMetadata={({props}) => ({durationInFrames: Math.round(props.durationSec * 30)})}
  />
  <Composition id="ListReel" component={ListReel} fps={30} width={1080} height={1920}
    durationInFrames={150} defaultProps={{video: 'list-01.mp4', durationSec: 5, title: '제목', items: []}}
    calculateMetadata={({props}) => ({durationInFrames: Math.round(props.durationSec * 30)})}
  />
  <Composition id="WordsReel" component={WordsReel} fps={30} width={1080} height={1920}
    durationInFrames={150} defaultProps={{video: 'words-01.mp4', durationSec: 5, title: '제목', before: [], words: []}}
    calculateMetadata={({props}) => ({durationInFrames: Math.round(props.durationSec * 30)})}
  />
  <Still id="WordsCover" component={WordsCover} width={1080} height={1920} defaultProps={{image: 'cover-words-01.jpg', pieces: []}} />
  {/* 유튜브 가로(16:9) 버전: 같은 컴포넌트, 화면만 가로 */}
  <Composition id="WordsWide" component={WordsReel} fps={30} width={1920} height={1080}
    durationInFrames={150} defaultProps={{video: 'words-01.mp4', durationSec: 5, scenes: []}}
    calculateMetadata={({props}) => ({durationInFrames: Math.round(props.durationSec * 30)})}
  />
  <Still id="WordsCoverWide" component={WordsCover} width={1920} height={1080} defaultProps={{image: 'cover-words-01.jpg', pieces: []}} />
  <Still id="Cover" component={Cover} width={1080} height={1920}
    defaultProps={{image: 'cover-ep1.jpg', seriesTitle: 'Move to Find Yourself', episode: 1, episodeTitle: '기세와 에너지'}} />
  <Still id="TalkCover" component={TalkCover} width={1080} height={1920}
    defaultProps={{image: 'cover-talk-01.jpg', title: '웰니스 사업가도\n본인 웰니스가 어려워'}} />
  </>
);
registerRoot(Root);
