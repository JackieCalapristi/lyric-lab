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

function count(text) {
  const counts = Object.fromEntries(Object.keys(WORDS).map((w) => [w, 0]));
  let words = 0;
  for (const line of text.split('\n')) {
    if (/^\s*\[.*\]\s*$/.test(line)) continue; // section headers like [Chorus]
    words += (line.match(/[\p{L}\p{N}'’]+/gu) ?? []).length;
    for (const [w, re] of Object.entries(WORDS)) counts[w] += (line.match(re) ?? []).length;
  }
  return { counts, words };
}

const dir = lyricsDir();
const eras = ERAS.map((era) => {
  const seen = new Set();
  const songs = [];
  const add = (folder, file, tier) => {
    const key = title(file).toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    const { counts, words } = count(readFileSync(join(dir, folder, file), 'utf8'));
    const t = title(file);
    songs.push({ title: LOWERCASE_ERAS.has(era.id) ? t.toLowerCase() : t, tier, vault: /-ftv\.txt$/.test(file), words, counts });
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
      .map(({ words, ...s }) => ({ ...s, counts: Object.fromEntries(Object.entries(s.counts).filter(([, n]) => n)) })),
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
