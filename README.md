# Lyric Lab

Data visualizations of Taylor Swift's lyrics, built with Astro.

| Page | Experiment |
|---|---|
| `/` | Home: links to every experiment (listed in `src/data/experiments.ts`, which also drives the nav tabs) |
| `/swear-jar` | **No. 01 The Swear Jar:** every swear word, album by album |
| `/words` | **No. 02 Her Favorite Words:** most-used words as a bubble chart, overall or per era |
| `/topics` | **No. 03 Not Just Boys:** every album track filed by topic, plus queer themes and fan readings |

## Run it

```bash
nvm use        # Node 20+
npm install
npm run dev
```

## Data

Lyrics come from the [`taylor`](https://github.com/wjakethompson/taylor) R package by W. Jake Thompson (MIT).
`npm run data` downloads them into `.cache/` (gitignored) and writes `src/data/swears.json`.
**The repo only ever stores derived counts, never lyrics.**

The script writes `src/data/swears.json` and `src/data/words.json`. Song topics and queer themes/readings are
hand-labeled in `src/data/topics.ts` (editorial calls, not computed).

Counting rules (in `scripts/build-data.mjs`):

- Words: fuck, shit, damn, hell, bitch, ass, dick, piss, plus variants (goddamn, bullshit, motherfucker…).
- Taylor's Version re-recordings count once, under the original album. From the Vault tracks count as bonus tracks of the era they were written in.
- Remixes, demos, piano/acoustic/pop versions are skipped (features' verses would otherwise sneak in).
