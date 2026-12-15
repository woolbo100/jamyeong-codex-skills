import React from 'react';
import {AbsoluteFill, Audio, Composition, registerRoot, staticFile, useCurrentFrame} from 'remotion';

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const Test = () => {
  const f = useCurrentFrame();
  const wipe = clamp((f - 36) / 14);
  const second = f >= 43;
  const arrive = 1 - Math.pow(1 - clamp((second ? f - 43 : f) / 17), 4);
  return <AbsoluteFill style={{
    background: 'radial-gradient(ellipse at 20% 70%, #392788, #10132e 65%)',
    fontFamily: '"Malgun Gothic","Apple SD Gothic Neo","Noto Sans CJK KR",sans-serif',
    color: '#fff', justifyContent: 'center', alignItems: 'center', overflow: 'hidden',
  }}>
    <Audio src={staticFile('studio-tone.wav')}/>
    {[0,1,2,3].map(i => <div key={i} style={{
      position:'absolute', width: 580+i*70, height: 300+i*52, borderRadius:'50%',
      border:'2px solid #a7afff66', transform:'rotate('+(f*.72+i*19)+'deg)',
    }}/>)}
    <div style={{position:'absolute',width:70,height:70,borderRadius:50,background:'#81f5ee',
      boxShadow:'0 0 80px #54baf8',transform:'rotate('+(f*3+155)+'deg) translateX(350px)'}}/>
    <div style={{fontSize:24,letterSpacing:7,color:'#83faf4'}}>JAMYEONG SCHOOL</div>
    <div style={{fontSize:91,fontWeight:700,letterSpacing:-5,opacity:arrive,
      transform:'translateY('+((1-arrive)*65)+'px)'}}>
      {second ? '영상 준비 완료' : '한글 모션 테스트'}
    </div>
    <AbsoluteFill style={{background:'#7deadd',transform:'translateX('+(wipe*240-120)+'%) skewX(-12deg)'}}/>
  </AbsoluteFill>;
};
registerRoot(() => <Composition id="StudioCheck" component={Test} width={1280}
  height={720} fps={30} durationInFrames={90}/>);
