// Builds src/data/swears.json from the lyric files in the `taylor` R package
// (https://github.com/wjakethompson/taylor, MIT). Only derived counts are
// written to the repo — never the lyrics themselves.
//
// Usage:  node scripts/build-data.mjs            (downloads the source into .cache/)
//         node scripts/build-data.mjs <lyricsDir> (use a local data-raw/lyrics folder)

import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function lyricsDir() {
  if (process.argv[2]) return process.argv[2];
  const cache = join(root, '.cache');
  const dir = join(cache, 'taylor-main', 'data-raw', 'lyrics');
  if (!existsSync(dir)) {
    mkdirSync(cache, { recursive: true });
    execSync(
      `curl -sL https://codeload.github.com/wjakethompson/taylor/tar.gz/refs/heads/main | tar xz -C "${cache}" --include='*/data-raw/lyrics/*'`,
      { stdio: 'inherit' },
    );
  }
  return dir;
}

// Each era: the standard album folder, plus the folders whose tracks count as
// "bonus" (deluxe editions). Vault tracks ("-ftv" in the Taylor's Version
// folders) also count as bonus tracks of the era they were written in.
const ERAS = [
  { id: 'debut', name: 'Taylor Swift', year: 2006, album: '01_taylor-swift', bonus: ['01a_taylor-swift-deluxe'] },
  { id: 'fearless', name: 'Fearless', year: 2008, album: '02_fearless', bonus: ['02a_fearless-platinum-edition', '02b_fearless-taylors-version'] },
  { id: 'speak-now', name: 'Speak Now', year: 2010, album: '03_speak-now', bonus: ['03a_speak-now-deluxe', '03b_speak-now-taylors-version'] },
  { id: 'red', name: 'Red', year: 2012, album: '04_red', bonus: ['04a_red-deluxe-edition', '04b_red-taylors-version'] },
  { id: '1989', name: '1989', year: 2014, album: '05_1989', bonus: ['05a_1989-deluxe', '05b_1989-taylors-version', '05c_1989-taylors-version-deluxe', '05d_1989-taylors-version-tangerine-edition'] },
  { id: 'reputation', name: 'reputation', year: 2017, album: '06_reputation', bonus: [] },
  { id: 'lover', name: 'Lover', year: 2019, album: '07_lover', bonus: [] },
  { id: 'folklore', name: 'folklore', year: 2020, album: '08_folklore', bonus: ['08a_folklore-deluxe-edition'] },
  { id: 'evermore', name: 'evermore', year: 2020, album: '09_evermore', bonus: ['09a_evermore-deluxe-edition'] },
  { id: 'midnights', name: 'Midnights', year: 2022, album: '10_midnights', bonus: ['10a_midnights-3am-edition', '10b_midnights-target-exclusive', '10c_midnights-til-dawn-edition', '10d_midnights-late-night-edition'] },
  { id: 'ttpd', name: 'The Tortured Poets Department', year: 2024, album: '11_the-tortured-poets-department', bonus: ['11a_the-tortured-poets-department-the-anthology'] },
  { id: 'showgirl', name: 'The Life of a Showgirl', year: 2025, album: '12_the-life-of-a-showgirl', bonus: ['12a_the-life-of-a-showgirl-the-encore'] },
];

// Order matters only for display. Each pattern runs on one lyric line.
const WORDS = {
  fuck: /\b(?:mother)?f+u+c+k\w*/gi,
  shit: /\b(?:bull|horse)?shit\w*/gi,
  damn: /\b(?:god)?damn\w*/gi,
  hell: /\bhell\b/gi,
  bitch: /\bbitch\w*/gi,
  ass: /\b(?:ass|asses|asshole\w*|dumbass|jackass|badass|smartass)\b/gi,
  dick: /\bdick(?:s|head\w*)?\b/gi,
  piss: /\bpiss\w*/gi,
};

const SMALL = new Set(['a', 'an', 'and', 'the', 'of', 'in', 'on', 'to', 'for', 'at', 'by', 'or', 'but']);
const FIX = { dont: "Don't", im: "I'm", youre: "You're", ive: "I've", id: "I'd", ill: "I'll", cant: "Can't", wont: "Won't", didnt: "Didn't", isnt: "Isn't", whos: "Who's", thats: "That's", theres: "There's", youd: "You'd", youll: "You'll", shes: "She's", hes: "He's", aint: "Ain't", wouldve: "Would've", couldve: "Could've", shouldve: "Should've", lets: "Let's", ttpd: 'TTPD' };

// Official stylings for titles the slug can't recover.
const TITLES = {
  'All Too Well 10mv': 'All Too Well (10 Minute Version)',
  'Anti Hero': 'Anti-Hero',
  'Question': 'Question...?',
  "Would've Could've Should've": "Would've, Could've, Should've",
  'Florida': 'Florida!!!',
  'Loml': 'loml',
  'Thank You Aimee': 'thanK you aIMee',
  'Tis the Damn Season': "'tis the damn season",
};
// folklore and evermore are styled in all lowercase.
const LOWERCASE_ERAS = new Set(['folklore', 'evermore']);

function title(slug) {
  const parts = slug.replace(/\.txt$/, '').replace(/^\d+_/, '').replace(/-(tv|ftv)(?=-|$)/g, '').split('-');
  const t = parts
    .map((w, i) => FIX[w] ?? (i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
  return TITLES[t] ?? t;
}

// Words too common (or too "ooh") to say anything about her writing.
const STOP = new Set(`a about above after again against all am an and any are aren't as at be because been before being
below between both but by can can't cannot could couldn't did didn't do does doesn't doing don't down during each few for
from further had hadn't has hasn't have haven't having he he'd he'll he's her here here's hers herself him himself his how
how's i i'd i'll i'm i've if in into is isn't it it's its itself let's me more most mustn't my myself no nor not of off on
once only or other ought our ours ourselves out over own same shan't she she'd she'll she's should shouldn't so some such
than that that's the their theirs them themselves then there there's these they they'd they'll they're they've this those
through to too under until up very was wasn't we we'd we'll we're we've were weren't what what's when when's where where's
which while who who's whom why why's with won't would wouldn't you you'd you'll you're you've your yours yourself
yourselves 'cause cause cuz gonna wanna gotta just like got get gets getting go goes going gone went say said says
ain't ya yeah yeh oh ooh ohh ah ahh uh uh-oh hey ha la na mm mmm eh woah whoa ayy hmm da di 'em em 'til til till
will can could would one now back still way make made see come came take took let know thing things every even also
well something everything anything nothing much many really around right want wanted tell told think thought
two lot ever look looked put keep kept us yet`.split(/\s+/));

function tokens(line) {
  return (line.toLowerCase().replace(/[’‘]/g, "'").match(/[\p{L}']+/gu) ?? [])
    .map((w) => w.replace(/^'+|'+$/g, (m, i) => (w === "'cause" ? m : '')))
    .map((w) => (/[a-z]{2,}in'?$/.test(w) && w.endsWith("in'") ? w.slice(0, -1) + 'g' : w))
    .filter((w) => w.length > 1 && !STOP.has(w) && !STOP.has(w.replace(/'s$/, '')));
}

function count(text) {
  const counts = Object.fromEntries(Object.keys(WORDS).map((w) => [w, 0]));
  const freq = new Map();
  let words = 0;
  for (const line of text.split('\n')) {
    if (/^\s*\[.*\]\s*$/.test(line)) continue; // section headers like [Chorus]
    words += (line.match(/[\p{L}\p{N}'’]+/gu) ?? []).length;
    for (const [w, re] of Object.entries(WORDS)) counts[w] += (line.match(re) ?? []).length;
    for (const t of tokens(line)) freq.set(t, (freq.get(t) ?? 0) + 1);
  }
  return { counts, words, freq };
}

const dir = lyricsDir();
const allSongs = [];
const eras = ERAS.map((era) => {
  const seen = new Set();
  const songs = [];
  const add = (folder, file, tier) => {
    const key = title(file).toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    const { counts, words, freq } = count(readFileSync(join(dir, folder, file), 'utf8'));
    const t = title(file);
    songs.push({ title: LOWERCASE_ERAS.has(era.id) ? t.toLowerCase() : t, tier, vault: /-ftv\.txt$/.test(file), words, freq, counts });
  };
  for (const f of readdirSync(join(dir, era.album)).sort()) add(era.album, f, 'album');
  for (const folder of era.bonus) {
    const tv = folder.includes('taylors-version') && !/deluxe|tangerine/.test(folder);
    for (const f of readdirSync(join(dir, folder)).sort()) {
      if (tv && !f.endsWith('-ftv.txt')) continue; // re-recordings of songs already counted
      if (/-(rmx|stringrmx|pianormx|mldr|popv|pianov|odr|acousticv)(-tv)?\.txt$/.test(f)) continue; // alternate versions and remixes
      add(folder, f, 'bonus');
    }
  }
  const total = (tier) => {
    const t = Object.fromEntries(Object.keys(WORDS).map((w) => [w, 0]));
    for (const s of songs) if (!tier || s.tier === tier) for (const w in t) t[w] += s.counts[w];
    return t;
  };
  allSongs.push(...songs.map((s) => ({ era: era.id, ...s })));
  return {
    id: era.id,
    name: era.name,
    year: era.year,
    songCount: { album: songs.filter((s) => s.tier === 'album').length, bonus: songs.filter((s) => s.tier === 'bonus').length },
    wordCount: {
      album: songs.filter((s) => s.tier === 'album').reduce((n, s) => n + s.words, 0),
      all: songs.reduce((n, s) => n + s.words, 0),
    },
    totals: { album: total('album'), all: total() },
    songs: songs
      .filter((s) => Object.values(s.counts).some(Boolean))
      .map(({ words, freq, ...s }) => ({ ...s, counts: Object.fromEntries(Object.entries(s.counts).filter(([, n]) => n)) })),
  };
});

const out = {
  source: 'Lyrics from the taylor R package by W. Jake Thompson (github.com/wjakethompson/taylor), counted by scripts/build-data.mjs',
  builtAt: new Date().toISOString().slice(0, 10),
  words: Object.keys(WORDS),
  eras,
};
writeFileSync(join(root, 'src/data/swears.json'), JSON.stringify(out, null, 2) + '\n');

for (const e of eras) {
  const fmt = (t) => Object.entries(t).filter(([, n]) => n).map(([w, n]) => `${w}:${n}`).join(' ');
  console.log(`${e.name.padEnd(30)} album[${fmt(e.totals.album)}]  all[${fmt(e.totals.all)}]`);
}

// --- Most-used words (standard album tracks only) ----------------------------
// For each word: times sung, and how many songs it appears in.
function topWords(songs, n) {
  const times = new Map();
  const inSongs = new Map();
  const where = new Map(); // word -> {song: count}
  for (const s of songs) {
    for (const [w, c] of s.freq) {
      times.set(w, (times.get(w) ?? 0) + c);
      inSongs.set(w, (inSongs.get(w) ?? 0) + 1);
      if (!where.has(w)) where.set(w, []);
      where.get(w).push([s.title, c]);
    }
  }
  const pick = (m) => [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n).map(([w]) => w);
  const words = new Set([...pick(times), ...pick(inSongs)]);
  return [...words].map((w) => ({
    w,
    times: times.get(w),
    songs: inSongs.get(w),
    top: where.get(w).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t, c]) => ({ t, c })),
  }));
}
const albumSongs = allSongs.filter((s) => s.tier === 'album');
const wordsOut = {
  builtAt: out.builtAt,
  all: { songCount: albumSongs.length, words: topWords(albumSongs, 60) },
  eras: ERAS.map((e) => {
    const songs = albumSongs.filter((s) => s.era === e.id);
    return { id: e.id, name: e.name, year: e.year, songCount: songs.length, words: topWords(songs, 36) };
  }),
};
writeFileSync(join(root, 'src/data/words.json'), JSON.stringify(wordsOut) + '\n');
console.log('\nTop words (songs):', wordsOut.all.words.sort((a, b) => b.songs - a.songs).slice(0, 40).map((x) => `${x.w}:${x.songs}/${x.times}`).join(' '));
console.log('\nTop words (times):', [...wordsOut.all.words].sort((a, b) => b.times - a.times).slice(0, 30).map((x) => `${x.w}:${x.times}`).join(' '));
