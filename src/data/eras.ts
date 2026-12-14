// Display metadata for each era. `color` is decoration only (ribbon, dots,
// accents) — the chart's data colors come from WORD_GROUPS below.
export const ERA_STYLE: Record<string, { short: string; color: string }> = {
  debut: { short: 'Debut', color: '#6FB39A' },
  fearless: { short: 'Fearless', color: '#E0B04E' },
  'speak-now': { short: 'Speak Now', color: '#9466AE' },
  red: { short: 'Red', color: '#B3302F' },
  '1989': { short: '1989', color: '#86C1DE' },
  reputation: { short: 'reputation', color: '#262626' },
  lover: { short: 'Lover', color: '#F0A3C0' },
  folklore: { short: 'folklore', color: '#A3A39C' },
  evermore: { short: 'evermore', color: '#A5643A' },
  midnights: { short: 'Midnights', color: '#2D3A66' },
  ttpd: { short: 'TTPD', color: '#CFC7B5' },
  showgirl: { short: 'Showgirl', color: '#E8802F' },
};

// Stack order bottom → top. Colors validated as a set (light surface #FBF6EE):
// chroma, lightness band, colorblind separation and 3:1 contrast all pass.
export const WORD_GROUPS = [
  { id: 'fuck', label: 'fuck', words: ['fuck'], color: '#B8336A' },
  { id: 'shit', label: 'shit', words: ['shit'], color: '#B07A10' },
  { id: 'damn', label: 'damn', words: ['damn'], color: '#3D5FB8' },
  { id: 'hell', label: 'hell', words: ['hell'], color: '#D9572B' },
  { id: 'bitch', label: 'bitch', words: ['bitch'], color: '#7A4CB0' },
  { id: 'other', label: 'ass · dick · piss', words: ['ass', 'dick', 'piss'], color: '#00977A' },
];
