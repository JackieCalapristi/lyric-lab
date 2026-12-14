// Display logic for the weather experiment (kept out of the .astro file).
import data from './weather.json';
import { ERA_STYLE } from './eras';

export const RAIN = '#2F7FA3';
export const SUN = '#D9A21B';
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
export const dot = (c: string) => `<span class="dot" style="background:${c}"></span>`;

// Rows: wet weather first, then the sky clearing. Empty-overall kinds still show.
export const ORDER = ['rain', 'storm', 'thunder', 'snow', 'wind', 'cloud', 'fog', 'rainbow', 'sun'];
export const ICON: Record<string, string> = { rain: '☂', storm: '⛈', thunder: '⚡', snow: '❄', wind: '〰', cloud: '☁', fog: '≋', rainbow: '◠', sun: '☀' };
export const kinds = ORDER.map((id) => data.kinds.find((k) => k.id === id)!);
// One-hue sequential ramp (light → dark) in count bins.
export const RAMP = ['#e3eef4', '#b7d4e4', '#86b5d1', '#4f8fb6', '#2a6b93', '#17496a'];
export const BINS = [1, 2, 4, 7, 12, 20];
export const rampLabel = (i: number) => (i === RAMP.length - 1 ? `${BINS[i]}+` : BINS[i + 1] - 1 === BINS[i] ? `${BINS[i]}` : `${BINS[i]}–${BINS[i + 1] - 1}`);
export const step = (n: number) => BINS.findLastIndex((b) => n >= b);
export type Era = (typeof data.eras)[number];
export const countOf = (e: Era, id: string) => (e.counts as Record<string, number>)[id] ?? 0;
export const cellStyle = (e: Era, id: string) => {
  const s = step(countOf(e, id));
  return `background:${RAMP[s]};color:${s >= 3 ? '#fff' : 'var(--ink)'}`;
};
export const cellTip = (e: Era, k: (typeof kinds)[number]) => {
  const n = countOf(e, k.id);
  const top = (e.top as Record<string, { t: string; n: number }[]>)[k.id] ?? [];
  return `<p class="tt-title">${dot(ERA_STYLE[e.id].color)}${esc(e.name)}</p><p class="tt-meta">${esc(k.label)} · ${n} mention${n === 1 ? '' : 's'}</p>${
    top.length ? `<ul>${top.map((s) => `<li><span></span><span>${esc(s.t)}</span><b>${s.n}</b></li>`).join('')}</ul>` : '<p class="tt-none">Clear skies.</p>'
  }`;
};

// Rain (with storms and thunder) against sunshine, per album.
export const wet = (e: (typeof data.eras)[number]) => e.counts.rain + e.counts.storm + e.counts.thunder;
export const rowMax = Math.max(...data.eras.flatMap((e) => [wet(e), e.counts.sun]));
export const sideTip = (e: (typeof data.eras)[number], side: 'wet' | 'sun') => {
  const rows = side === 'sun' ? e.top.sun : [...e.top.rain, ...e.top.storm, ...e.top.thunder].sort((a, b) => b.n - a.n).slice(0, 4);
  const n = side === 'sun' ? e.counts.sun : wet(e);
  return `<p class="tt-title">${dot(side === 'sun' ? SUN : RAIN)}${esc(e.name)}</p><p class="tt-meta">${n} ${side === 'sun' ? 'sunshine' : 'rain, storm and thunder'} mention${n === 1 ? '' : 's'}</p>${
    rows.length ? `<ul>${rows.map((s) => `<li><span></span><span>${esc(s.t)}</span><b>${s.n}</b></li>`).join('')}</ul>` : '<p class="tt-none">None.</p>'
  }`;
};