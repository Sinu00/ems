// Scene timings, copied from the recorded voiceover (milliseconds).
// One audio track plays the whole time; each scene is placed on top of it.
//
//   from             = round(startMs / 1000 * 30)
//   durationInFrames = round(durationMs / 1000 * 30)
//
// Computed as ms * 30 / 1000 so 7850 ms gives exactly 235.5 -> 236 (no float drift).
// There is a 450 ms pause between segments. `slotFrames` runs a scene up to the next
// scene's start, so the screen never goes empty during the pause.

export const FPS = 30;
export const TOTAL_MS = 318710;
export const TOTAL_FRAMES = 9561;

const TIMINGS_MS: Array<[id: number, startMs: number, durationMs: number]> = [
  [1, 0, 7400],
  [2, 7850, 7880],
  [3, 16180, 10280],
  [4, 26910, 9520],
  [5, 36880, 9360],
  [6, 46690, 10080],
  [7, 57220, 10080],
  [8, 67750, 8800],
  [9, 77000, 12680],
  [10, 90130, 11360],
  [11, 101940, 8720],
  [12, 111110, 10680],
  [13, 122240, 7400],
  [14, 130090, 7880],
  [15, 138420, 8600],
  [16, 147470, 8080],
  [17, 156000, 8840],
  [18, 165290, 9760],
  [19, 175500, 6080],
  [20, 182030, 8120],
  [21, 190600, 7240],
  [22, 198290, 8520],
  [23, 207260, 8000],
  [24, 215710, 12360],
  [25, 228520, 7160],
  [26, 236130, 11160],
  [27, 247740, 11640],
  [28, 259830, 11040],
  [29, 271320, 10640],
  [30, 282410, 10160],
  [31, 293020, 11600],
  [32, 305070, 13640],
];

const msToFrames = (ms: number) => Math.round((ms * FPS) / 1000);

export type SceneTiming = {
  id: number;
  from: number; // first frame of the narration
  durationInFrames: number; // length of the narration
  slotFrames: number; // from this scene's start to the next scene's start
};

export const SCENES: SceneTiming[] = TIMINGS_MS.map(([id, startMs, durationMs], i) => {
  const from = msToFrames(startMs);
  const durationInFrames = msToFrames(durationMs);
  const next = TIMINGS_MS[i + 1];
  const nextFrom = next ? msToFrames(next[1]) : TOTAL_FRAMES;
  return { id, from, durationInFrames, slotFrames: nextFrom - from };
});
