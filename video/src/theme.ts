// Same discipline as the app: one neutral dark palette, one blue accent.
import '@fontsource-variable/inter';
import '@fontsource-variable/noto-sans-malayalam';

export const color = {
  bg: '#0b0b0f',
  surface: '#121218',
  surfaceRaised: '#17171f',
  line: '#26262f',
  lineStrong: '#3a3a46',
  text: '#ededf0',
  muted: '#8e8e9a',
  faint: '#5c5c68',
  accent: '#3b82f6',
  accentSoft: 'rgba(59, 130, 246, 0.14)',
  // Used only for error states (400 / 403), never decoratively.
  danger: '#f05252',
  dangerSoft: 'rgba(240, 82, 82, 0.12)',
};

export const font = {
  sans: '"Inter Variable", "Inter", -apple-system, "Helvetica Neue", sans-serif',
  // Inter first: English words inside a Malayalam line stay in Inter, Malayalam glyphs fall through to Noto.
  malayalam: '"Inter Variable", "Noto Sans Malayalam Variable", "Noto Sans Malayalam", sans-serif',
  mono: '"SF Mono", Menlo, Monaco, "Cascadia Mono", monospace',
};

export const PAD_X = 140;
