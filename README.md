# Lyric Lab

Data visualizations of Taylor Swift's lyrics, built with Astro.

| Page | Experiment |
|---|---|
| `/` | Home: links to every experiment (listed in `src/data/experiments.ts`, which also drives the nav tabs) |
| `/swear-jar` | **No. 01 The Swear Jar:** every swear word, album by album |
| `/topics` | **No. 02 What She Writes About:** every album track filed by topic |
| `/places` | **No. 03 Places She Sings About:** every real place she names, on a map |
| `/colors` | **No. 04 Her Color Palette:** every color word, overall and per album |
| `/words` | **No. 05 Her Favorite Words:** most-used words as a bubble chart, overall or per era |
| `/bridges` | **No. 06 The Bridge Report:** every bridge's length and where it lands |
| `/you-and-i` | **No. 07 From You to I:** the shift from “you” to “I” in her pronouns |
| `/clock` | **No. 08 The 3am Clock:** every clock time and time-of-day word she sings |
| `/weather` | **No. 09 The Forecast:** rain, snow, storms and sunshine, album by album |
| `/rhymes` | **No. 10 Rhymes She Reuses:** the rhyme pairs and sounds she comes back to |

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

The script writes `swears.json`, `words.json`, `pronouns.json` and `colors.json` in `src/data/`. Song topics are
hand-labeled in `src/data/topics.ts` (editorial calls, not computed).

Counting rules (in `scripts/build-data.mjs`):

- Words: fuck, shit, damn, hell, bitch, ass, dick, piss, plus variants (goddamn, bullshit, motherfucker…).
- Taylor's Version re-recordings count once, under the original album. From the Vault tracks count as bonus tracks of the era they were written in.
- Remixes, demos, piano/acoustic/pop versions are skipped (features' verses would otherwise sneak in).
