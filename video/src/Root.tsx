import React from 'react';
import { Composition } from 'remotion';
import { Explainer } from './Explainer';
import { FPS, TOTAL_FRAMES } from './timing';

export const RemotionRoot: React.FC = () => (
  <Composition id="EmsExplainer" component={Explainer} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
);
