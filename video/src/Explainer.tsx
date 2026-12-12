// The whole video: one voiceover track, 32 scenes placed on the exact timings in timing.ts.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { SCENES, TOTAL_FRAMES } from './timing';
import { color, font, PAD_X } from './theme';
import type { SceneProps } from './components';
import { S01, S02, S03, S04, S05, S06, S07, S08, S09 } from './scenes/part1';
import { S10, S11, S12, S13, S14, S15, S16, S17, S18, S19 } from './scenes/part2';
import { S20, S21, S22, S23, S24, S25, S26 } from './scenes/part3';
import { S27, S28, S29, S30, S31, S32 } from './scenes/part4';

const SCENE_COMPONENTS: Record<number, React.FC<SceneProps>> = {
  1: S01, 2: S02, 3: S03, 4: S04, 5: S05, 6: S06, 7: S07, 8: S08, 9: S09,
  10: S10, 11: S11, 12: S12, 13: S13, 14: S14, 15: S15, 16: S16, 17: S17, 18: S18, 19: S19,
  20: S20, 21: S21, 22: S22, 23: S23, 24: S24, 25: S25, 26: S26,
  27: S27, 28: S28, 29: S29, 30: S30, 31: S31, 32: S32,
};

// Fades a scene in at its start and out just before the next scene starts.
// The first scene does not fade in, so frame 0 (the poster image) is the title card.
const SceneShell: React.FC<{ slot: number; fadeIn: boolean; children: React.ReactNode }> = ({ slot, fadeIn, children }) => {
  const frame = useCurrentFrame();
  const opacity = Math.min(
    fadeIn ? interpolate(frame, [0, 8], [0, 1], { extrapolateRight: 'clamp' }) : 1,
    interpolate(frame, [slot - 7, slot], [1, 0], { extrapolateLeft: 'clamp' }),
  );
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

// Footer: scene number and a thin progress line. Lives outside the scenes, so it never blinks.
const Footer: React.FC = () => {
  const frame = useCurrentFrame();
  const current = [...SCENES].reverse().find((s) => frame >= s.from) ?? SCENES[0];
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: PAD_X,
          right: PAD_X,
          bottom: 44,
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: font.sans,
          fontSize: 22,
          color: color.faint,
        }}
      >
        <span>EMS · how it is built</span>
        <span style={{ fontVariantNumeric: 'tabular-nums' }}>
          {String(current.id).padStart(2, '0')} / {SCENES.length}
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, bottom: 0, height: 3, width: `${(frame / TOTAL_FRAMES) * 100}%`, background: color.accent }} />
    </>
  );
};

// Wait for both web fonts before any frame is captured.
function useFonts() {
  const [handle] = useState(() => delayRender('Loading fonts'));
  useEffect(() => {
    Promise.all([
      document.fonts.load('600 40px "Inter Variable"'),
      document.fonts.load('500 40px "Noto Sans Malayalam Variable"', 'മലയാളം'),
    ])
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);
}

export const Explainer: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: color.bg }}>
      <Audio src={staticFile('voiceover.mp3')} />
      {SCENES.map((s) => {
        const Scene = SCENE_COMPONENTS[s.id];
        // Starts exactly at the narration's first frame; stays on screen until the next scene starts.
        return (
          <Sequence key={s.id} name={`Scene ${s.id}`} from={s.from} durationInFrames={s.slotFrames}>
            <SceneShell slot={s.slotFrames} fadeIn={s.id !== 1}>
              <Scene dur={s.durationInFrames} />
            </SceneShell>
          </Sequence>
        );
      })}
      <Footer />
    </AbsoluteFill>
  );
};
