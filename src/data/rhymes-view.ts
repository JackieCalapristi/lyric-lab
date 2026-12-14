// Display logic for the rhymes experiment (kept out of the .astro file).
import data from './rhymes.json';
import { ERA_STYLE } from './eras';

export const REUSED = '#A5643A';
export const FRESH = '#CFC3B3';
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const dot = (c: string) => `<span class="dot" style="background:${c}"></span>`;
const eraName = Object.fromEntries(data.eras.map((e) => [e.id, e.name]));
const eraIndex = Object.fromEntries(data.eras.map((e, i) => [e.id, i]));

export type Pair = (typeof data.pairs)[number];
export type Song = Pair['songs'][number];
export const topPairs = data.pairs.slice(0, 20).map((p) => ({
  ...p,
  songs: [...p.songs].sort((a, b) => eraIndex[a.era] - eraIndex[b.era]),
  albums: new Set(p.songs.map((s) => s.era)).size,
}));
export const songTip = (p: Pair, s: Song) =>
  `<p class="tt-title">${dot(ERA_STYLE[s.era].color)}${esc(s.t)}</p><p class="tt-meta">${esc(eraName[s.era])}</p><p>Rhymes <b>${esc(p.a)}</b> with <b>${esc(p.b)}</b></p>`;

export const sounds = data.sounds.slice(0, 12);
export const soundMax = sounds[0].pairs;
export const chipSize = (n: number, max: number) => 13 + Math.sqrt(n / max) * 17;

export const eras = data.eras;
export const reuseMax = Math.max(...data.eras.map((e) => e.pairs));
export const reuseTip = (e: (typeof data.eras)[number]) =>
  `<p class="tt-title">${dot(ERA_STYLE[e.id].color)}${esc(e.name)}</p><p class="tt-meta">${e.pairs} different rhyme pairs</p><ul><li>${dot(REUSED)}<span>Used on an earlier album</span><b>${e.reused}</b></li><li>${dot(FRESH)}<span>New</span><b>${e.pairs - e.reused}</b></li></ul>`;
export const pct = (e: (typeof data.eras)[number]) => Math.round((e.reused / e.pairs) * 100);
