// One composition. Its data comes from a script file:
//   default (Malayalam):  npx remotion render src/index.ts EmsExplainer out/ems-explainer.mp4
//   English:              npx remotion render src/index.ts EmsExplainer out/ems-explainer-en.mp4 --props=./script.en.json
// The script file brings the audio file name, the total length, and each scene's kicker and timings.
import React from 'react';
import { Composition } from 'remotion';
import { Explainer } from './Explainer';
import { FPS, msToFrames, type ScriptFile } from './timing';
import malayalam from '../script.json';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="EmsExplainer"
    component={Explainer}
    defaultProps={malayalam as ScriptFile}
    calculateMetadata={({ props }) => ({ durationInFrames: msToFrames(props.totalMs) })}
    durationInFrames={msToFrames(malayalam.totalMs)}
    fps={FPS}
    width={1920}
    height={1080}
  />
);
