# Lyric Lab

Data visualizations of Taylor Swift's lyrics, built with Astro.

**No. 01 — The Swear Jar:** every swear word, album by album, from her debut to *The Life of a Showgirl*.
Toggle standard albums vs. deluxe & vault tracks, raw counts vs. per 1,000 words, and chart vs. table.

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

Counting rules (in `scripts/build-data.mjs`):

- Words: fuck, shit, damn, hell, bitch, ass, dick, piss, plus variants (goddamn, bullshit, motherfucker…).
- Taylor's Version re-recordings count once, under the original album. From the Vault tracks count as bonus tracks of the era they were written in.
- Remixes, demos, piano/acoustic/pop versions are skipped (features' verses would otherwise sneak in).
