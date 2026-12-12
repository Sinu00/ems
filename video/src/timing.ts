// Scene timings come from the script file (script.json, script.en.json): each segment has the
// startMs and durationMs of its line in the recorded voiceover, and the file has totalMs.
//
//   from             = round(startMs / 1000 * 30)
//   durationInFrames = round(durationMs / 1000 * 30)
//
// Computed as ms * 30 / 1000 so 7850 ms gives exactly 235.5 -> 236 (no float drift).
// There is a short pause between segments. `slotFrames` runs a scene up to the next
// scene's start, so the screen never goes empty during the pause.

export const FPS = 30;

export const msToFrames = (ms: number) => Math.round((ms * FPS) / 1000);

// The shape of script.json / script.en.json (fields the video uses).
export type ScriptSegment = {
  id: number;
  kicker: string;
  startMs: number;
  durationMs: number;
  narration?: string;
  onScreen?: string;
  visual?: string;
};

export type ScriptFile = {
  title: string;
  language?: string;
  audio: string; // file name inside video/public
  totalMs: number;
  segments: ScriptSegment[];
};

export type SceneTiming = {
  id: number;
  kicker: string;
  from: number; // first frame of the narration
  durationInFrames: number; // length of the narration
  slotFrames: number; // from this scene's start to the next scene's start
};

export function buildScenes(script: ScriptFile): SceneTiming[] {
  const totalFrames = msToFrames(script.totalMs);
  return script.segments.map((segment, i) => {
    const from = msToFrames(segment.startMs);
    const next = script.segments[i + 1];
    const nextFrom = next ? msToFrames(next.startMs) : totalFrames;
    return {
      id: segment.id,
      kicker: segment.kicker,
      from,
      durationInFrames: msToFrames(segment.durationMs),
      slotFrames: nextFrom - from,
    };
  });
}
