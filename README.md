# Lyric Lab

Data visualizations of Taylor Swift's lyrics, built with Astro.

**Live:** https://jackiecalapristi.com/lyric-lab/

| Page | Experiment |
|---|---|
| `/` | Home: links to every experiment (listed in `src/data/experiments.ts`, which also drives the nav tabs) |
| `/swear-jar` | **No. 01 The Swear Jar:** every swear word, album by album |
| `/topics` | **No. 02 What She Writes About:** every album track filed by topic |
| `/places` | **No. 03 Places She Sings About:** every real place she names, on a map |
| `/clock` | **No. 04 The Midnight Clock:** every clock time and time-of-day word she sings |
| `/colors` | **No. 05 Her Color Palette:** every color word, overall and per album |
| `/weather` | **No. 06 The Forecast:** rain, snow, storms and sunshine, album by album |
| `/words` | **No. 07 Her Favorite Words:** most-used words as a bubble chart, overall or per era |
| `/rhymes` | **No. 08 Rhymes She Reuses:** the rhyme pairs and sounds she comes back to |
| `/bridges` | **No. 09 The Bridge Report:** every bridge's length and where it lands |
| `/you-and-i` | **No. 10 From You to I:** the shift from “you” to “I” in her pronouns |
| `/ages` | **No. 11 Forever Seventeen:** every age she sings, against her own age at the time |
| `/calendar` | **No. 12 All Summer Long:** every month, season and holiday she names |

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

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages
(`.github/workflows/deploy.yml`). The chart data in `src/data/*.json` is
committed, so the build never needs the lyrics. After changing the counting in
`scripts/build-data.mjs`, run `npm run data` locally and commit the new JSON.
