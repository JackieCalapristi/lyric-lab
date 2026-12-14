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

const SMALL = new Set(['a', 'an', 'and', 'the', 'of', 'in', 'on', 'to', 'for', 'at', 'by', 'or', 'but', 'as']);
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
  'Marys Song': "Mary's Song (Oh My My My)",
  'Ready for It': '...Ready for It?',
  'Its Nice to Have a Friend': "It's Nice to Have a Friend",
  "Who's Afraid of Little Old Me": "Who's Afraid of Little Old Me?",
  'No Body No Crime': 'no body, no crime',
  'Guilty as Sin': 'Guilty as Sin?',
  'So Long London': 'So Long, London',
  'I Can Fix Him No Really I Can': 'I Can Fix Him (No Really I Can)',
  'Me': 'ME!',
  'Cancelled': 'CANCELLED!',
  "You're on Your Own Kid": "You're on Your Own, Kid",
  'So It Goes': 'So It Goes...',
  'I Knew You Were Trouble': 'I Knew You Were Trouble.',
  'Forever N Always': 'Forever & Always',
  'Miss Americana N the Heartbreak Prince': 'Miss Americana & The Heartbreak Prince',
  'Tied Together With a Smile': 'Tied Together with a Smile',
  'Tim Mcgraw': 'Tim McGraw',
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
  const raw = new Map(); // every token, nothing filtered
  let words = 0;
  let section = '';
  let bridgeWords = 0;
  let bridgeStart = null; // words sung before the first bridge
  let bridges = 0;
  for (const line of text.split('\n')) {
    const head = line.match(/^\s*\[([^\]:]*)/);
    if (head && /\]\s*$/.test(line)) {
      section = head[1].trim().toLowerCase();
      if (/^bridge/.test(section)) { bridges++; bridgeStart ??= words; }
      continue; // section headers like [Chorus]
    }
    const n = (line.match(/[\p{L}\p{N}'’]+/gu) ?? []).length;
    words += n;
    if (/^bridge/.test(section)) bridgeWords += n;
    for (const [w, re] of Object.entries(WORDS)) counts[w] += (line.match(re) ?? []).length;
    for (const t of tokens(line)) freq.set(t, (freq.get(t) ?? 0) + 1);
    for (const t of line.toLowerCase().replace(/[’‘]/g, "'").match(/[\p{L}']+/gu) ?? []) raw.set(t, (raw.get(t) ?? 0) + 1);
  }
  return { counts, words, freq, raw, bridge: { words: bridgeWords, start: bridgeStart, sections: bridges } };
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
    const text = readFileSync(join(dir, folder, file), 'utf8').replace(/’/g, "'");
    const { counts, words, freq, raw, bridge } = count(text);
    const t = title(file);
    songs.push({ title: LOWERCASE_ERAS.has(era.id) ? t.toLowerCase() : t, tier, vault: /-ftv\.txt$/.test(file), words, freq, raw, bridge, text, counts });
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
      .map(({ words, freq, raw, bridge, text, ...s }) => ({ ...s, counts: Object.fromEntries(Object.entries(s.counts).filter(([, n]) => n)) })),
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

// --- Pronouns (standard album tracks) -----------------------------------------
// Contractions count toward their pronoun: "you're" is you, "i'll" is I.
const PRONOUNS = {
  i: ['i', 'me', 'my', 'mine', 'myself'],
  you: ['you', 'your', 'yours', 'yourself', 'yourselves', 'ya', "y'all"],
  we: ['we', 'us', 'our', 'ours', 'ourselves'],
  he: ['he', 'him', 'his', 'himself'],
  she: ['she', 'her', 'hers', 'herself'],
  they: ['they', 'them', 'their', 'theirs', 'themselves', "'em"],
};
const pronounOf = new Map(Object.entries(PRONOUNS).flatMap(([p, ws]) => ws.map((w) => [w, p])));
function pronouns(rawMap) {
  const c = Object.fromEntries(Object.keys(PRONOUNS).map((p) => [p, 0]));
  for (const [tok, n] of rawMap) {
    const t = tok.replace(/^'+(?!em$)|'+$/g, '');
    const p = pronounOf.get(t) ?? pronounOf.get(t.split("'")[0]) ?? (tok === "'em" ? 'they' : undefined);
    if (p) c[p] += n;
  }
  return c;
}
const pronounOut = {
  builtAt: out.builtAt,
  groups: Object.keys(PRONOUNS),
  eras: ERAS.map((e) => {
    const songs = albumSongs.filter((s) => s.era === e.id).map((s) => ({ title: s.title, words: s.words, c: pronouns(s.raw) }));
    const c = Object.fromEntries(Object.keys(PRONOUNS).map((p) => [p, songs.reduce((n, s) => n + s.c[p], 0)]));
    return { id: e.id, name: e.name, year: e.year, words: songs.reduce((n, s) => n + s.words, 0), counts: c, songs };
  }),
};
writeFileSync(join(root, 'src/data/pronouns.json'), JSON.stringify(pronounOut) + '\n');
for (const e of pronounOut.eras) {
  const tot = Object.values(e.counts).reduce((a, b) => a + b, 0);
  console.log(e.id.padEnd(12), Object.entries(e.counts).map(([p, n]) => `${p}:${Math.round((n / tot) * 100)}%`).join(' '), ' I/you', (e.counts.i / e.counts.you).toFixed(2));
}

// --- Colors (all album tracks, standard) ---------------------------------------
// word variants -> display color. Hexes are the color itself, for swatches.
const COLORS = [
  { id: 'red', words: ['red', 'reds'], hex: '#C8302F' },
  { id: 'scarlet', words: ['scarlet'], hex: '#E0362B' },
  { id: 'crimson', words: ['crimson'], hex: '#A31F34' },
  { id: 'maroon', words: ['maroon'], hex: '#7A1F2B' },
  { id: 'burgundy', words: ['burgundy'], hex: '#6E1E2E' },
  { id: 'pink', words: ['pink'], hex: '#EE9CB8' },
  { id: 'rose', words: ['rosé', 'rose-colored', 'rose-gold'], hex: '#E8B4B8' },
  { id: 'orange', words: ['orange'], hex: '#E8802F' },
  { id: 'gold', words: ['gold', 'golden'], hex: '#D4A23A' },
  { id: 'yellow', words: ['yellow'], hex: '#F2D04B' },
  { id: 'green', words: ['green', 'greens'], hex: '#4E8F4A' },
  { id: 'emerald', words: ['emerald', 'emeralds'], hex: '#1F8A5B' },
  { id: 'jade', words: ['jade'], hex: '#5FA88A' },
  { id: 'teal', words: ['teal'], hex: '#2D8C8C' },
  { id: 'blue', words: ['blue', 'blues'], hex: '#3A64B5' },
  { id: 'navy', words: ['navy'], hex: '#22325E' },
  { id: 'indigo', words: ['indigo'], hex: '#3F3A8C' },
  { id: 'aquamarine', words: ['aquamarine', 'aqua'], hex: '#6CC9C0' },
  { id: 'lavender', words: ['lavender'], hex: '#B5A2D6' },
  { id: 'purple', words: ['purple', 'violet'], hex: '#7A4CB0' },
  { id: 'opal', words: ['opal', 'opalite', 'opals'], hex: '#CFE6E8' },
  { id: 'silver', words: ['silver'], hex: '#AEB4BA' },
  { id: 'grey', words: ['grey', 'gray', 'greys', 'grays'], hex: '#8E8C88' },
  { id: 'white', words: ['white'], hex: '#F4F0E8' },
  { id: 'ivory', words: ['ivory'], hex: '#EFE6D2' },
  { id: 'black', words: ['black'], hex: '#1E1C1B' },
  { id: 'brown', words: ['brown'], hex: '#7B5134' },
  { id: 'bronze', words: ['bronze'], hex: '#A8743B' },
];
const colorOf = new Map(COLORS.flatMap((c) => c.words.map((w) => [w, c.id])));
const colorOut = {
  builtAt: out.builtAt,
  colors: COLORS.map(({ id, hex }) => ({ id, hex })),
  eras: ERAS.map((e) => {
    const songs = albumSongs.filter((s) => s.era === e.id);
    const counts = {};
    const where = {};
    for (const s of songs) {
      for (const [tok, n] of s.raw) {
        const c = colorOf.get(tok.replace(/^'+|'+$/g, ''));
        if (!c) continue;
        counts[c] = (counts[c] ?? 0) + n;
        (where[c] ??= []).push({ t: s.title, n });
      }
    }
    for (const c in where) where[c].sort((a, b) => b.n - a.n);
    return { id: e.id, name: e.name, year: e.year, songCount: songs.length, counts, where };
  }),
};
writeFileSync(join(root, 'src/data/colors.json'), JSON.stringify(colorOut) + '\n');
const tot = {};
for (const e of colorOut.eras) for (const [c, n] of Object.entries(e.counts)) tot[c] = (tot[c] ?? 0) + n;
console.log('\nColors:', Object.entries(tot).sort((a, b) => b[1] - a[1]).map(([c, n]) => `${c}:${n}`).join(' '));
for (const e of colorOut.eras) console.log(e.id.padEnd(12), Object.entries(e.counts).sort((a, b) => b[1] - a[1]).map(([c, n]) => `${c}:${n}`).join(' '));

// --- Bridges (standard album tracks) -------------------------------------------
const bridgeOut = {
  builtAt: out.builtAt,
  eras: ERAS.map((e) => ({
    id: e.id,
    name: e.name,
    year: e.year,
    songs: albumSongs
      .filter((s) => s.era === e.id)
      .map((s) => ({
        title: s.title,
        words: s.words,
        bw: s.bridge.words,
        // where the bridge starts, as a share of the song (0 = top, 1 = end)
        at: s.bridge.start == null ? null : +(s.bridge.start / s.words).toFixed(3),
        n: s.bridge.sections,
      })),
  })),
};
writeFileSync(join(root, 'src/data/bridges.json'), JSON.stringify(bridgeOut) + '\n');
const med = (a) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; };
console.log('');
for (const e of bridgeOut.eras) {
  const w = e.songs.filter((s) => s.bw).map((s) => s.bw);
  console.log('bridge', e.id.padEnd(12), `${w.length}/${e.songs.length}`, 'median', med(w), 'max', Math.max(...w));
}

// --- Places (every track, standard and bonus) -------------------------------------
// [name to show, regex, lat, lon, city it belongs to (for grouping), kind]
const PLACES = [
  ['New York', /\bNew York\b/g, 40.7128, -74.006, 'New York', 'city'],
  ['Manhattan', /\bManhattan\b/g, 40.7831, -73.9712, 'New York', 'neighborhood'],
  ['Brooklyn', /\bBrooklyn\b/g, 40.6782, -73.9442, 'New York', 'neighborhood'],
  ['Cornelia Street', /\bCornelia Street\b/g, 40.7317, -74.0024, 'New York', 'street'],
  ['Chelsea Hotel', /\bChelsea Hotel\b/g, 40.7445, -73.9969, 'New York', 'landmark'],
  ['Coney Island', /\bConey Island\b/g, 40.5755, -73.9707, 'New York', 'neighborhood'],
  ['Central Park', /\bCentral Park\b/g, 40.7829, -73.9654, 'New York', 'landmark'],
  ['London', /\bLondon\b/g, 51.5072, -0.1276, 'London', 'city'],
  ['Highgate', /\bHighgate\b/g, 51.5713, -0.1466, 'London', 'neighborhood'],
  ['Hackney', /\bHackney\b/g, 51.545, -0.0553, 'London', 'neighborhood'],
  ['Camden Market', /\bCamden\b/g, 51.5413, -0.1466, 'London', 'landmark'],
  ['Brixton', /\bBrixton\b/g, 51.4613, -0.1156, 'London', 'neighborhood'],
  ['Shoreditch', /\bShoreditch\b/g, 51.5265, -0.0798, 'London', 'neighborhood'],
  ['Bond Street', /\bBond Street\b/g, 51.5142, -0.1494, 'London', 'street'],
  ['Soho', /\bSoho\b/g, 51.5136, -0.1365, 'London', 'neighborhood'],
  ['Hampstead Heath', /\bthe Heath\b/g, 51.5608, -0.1631, 'London', 'landmark'],
  ['Paris', /\bParis\b/g, 48.8566, 2.3522, 'Paris', 'city'],
  ['Saint-Tropez', /\bSaint-Tropez\b/g, 43.2692, 6.6389, 'Saint-Tropez', 'city'],
  ['French Riviera', /\bRiviera\b/g, 43.7102, 7.262, 'French Riviera', 'region'],
  ['Hollywood', /\bHollywood\b/g, 34.0928, -118.3287, 'Los Angeles', 'neighborhood'],
  ['Los Angeles', /\bL\.A\./g, 34.0522, -118.2437, 'Los Angeles', 'city'],
  ['Florida', /\bFlorida\b/g, 27.9944, -81.7603, 'Florida', 'state'],
  ['Texas', /\bTexas\b/g, 31.9686, -99.9018, 'Texas', 'state'],
  ['Tennessee', /\bTennessee\b/g, 35.8601, -86.6602, 'Tennessee', 'state'],
  ['Georgia', /\bGeorgia\b/g, 32.6782, -83.223, 'Georgia', 'state'],
  ['Tupelo', /\bTupelo\b/g, 34.2576, -88.7034, 'Tupelo', 'city'],
  ['St. Louis', /\bSt\. Louis\b/g, 38.627, -90.1994, 'St. Louis', 'city'],
  ['Rhode Island', /\bRhode Island\b/g, 41.5801, -71.4774, 'Rhode Island', 'state'],
  ['Pennsylvania', /\bPennsylvania\b/g, 41.2033, -77.1945, 'Pennsylvania', 'state'],
];
const placeHits = PLACES.map(([name, re, lat, lon, city, kind]) => {
  const songs = [];
  for (const s of allSongs) {
    let n = 0;
    for (const line of s.text.split('\n')) if (!/^\s*\[/.test(line)) n += (line.match(re) ?? []).length;
    if (n) songs.push({ t: s.title, era: s.era, tier: s.tier, n });
  }
  songs.sort((a, b) => b.n - a.n);
  return { name, lat, lon, city, kind, songs };
}).filter((p) => p.songs.length);
writeFileSync(join(root, 'src/data/places.json'), JSON.stringify({ builtAt: out.builtAt, places: placeHits }) + '\n');
console.log('\nPlaces:', placeHits.map((p) => `${p.name}:${p.songs.reduce((a, s) => a + s.n, 0)}`).join(' '));
