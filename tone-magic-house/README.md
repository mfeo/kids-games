# Explore how tone changes a Mandarin syllable, then identify tones from recordings

Explore how tone changes a Mandarin syllable, then identify tones from recordings. This is an independent static game with Traditional Chinese
controls, locally served recordings, and no speech synthesis or external service.

## Run

From this directory:

```bash
bun run dev
```

Open `http://localhost:8084`. The server listens on all local interfaces.
The shared game launcher (the site's game selection page) also lists this game;
restart its server to refresh the game list.

## Rules

- Explore eight syllable families: ma, yi, tang, ba, da, tu, ji and wu, each with four tones (32 unchanged recordings).
- Choosing a tone changes its word, spelling, meaning and original recording.
- Challenge mode asks eight questions from the chosen family, twice per tone.
- Before a correct answer, hide the word, picture, tone mark and selected tone.
- Wrong answers can be retried without penalty. Correct answers score once.
- First-tone word spelling has no mark; the separate tone button uses a level mark.
- Neutral tone is not included. Third-tone examples are isolated syllables;
  the illustrative contour does not describe every realization in connected speech.
- No countdown, lives or score penalties. Restart resets progress.
- Replay keeps the same question. Audio errors offer a retry and block answering.
- Returning home or hiding the page cancels playback and ignores late events.

## Implementation and validation

`data.js` contains the curriculum and recording mapping. `model.js` implements
immutable state transitions. `player.js` handles playback, timeout and cancellation.
`game.js` connects the model to the page. Tests inject random values and playback
events, so no real time, audio device or network is required.

```bash
bun test
```

Manually verify a complete game, wrong answers, retries, replay, interrupted audio,
and phone/tablet layouts. For the train, also drag tiles into specific carriages
and cancel a drag outside the train. Physical iPad audio testing remains necessary.

The recordings are from the Ministry of Digital Affairs character database, not
the Ministry of Education's individual-symbol recordings used by the other games.
See [audio/README.md](audio/README.md) for source attribution, licensing and checksums.

## Browser regression checks

From `bopomofo-train`, run `bun install`, then `bun run test:browser`.
If Chromium is missing, install it once with `bunx playwright install chromium`.
This checks both new games, including click and drag placement, a full trip,
all tone families, answer concealment, retry and cancellation. Requests are
fulfilled from local files; media completion and timeouts are simulated explicitly
without a network server or wall-clock timing. Real playback is checked separately.

## Added vocabulary

The added four-tone sets are 八拔把爸, 搭答打大, 禿圖土兔, 雞急擠寄,
and 烏無五霧. Meanings disambiguate polyphonic characters: 答 refers to 回答,
把 to 把手, and 打 to 打鼓. The family picker is generated from `GROUPS`, the
curriculum collection, so new entries appear in both exploration and challenges.

Reference checks:
- 答: https://dict.mini.moe.edu.tw/SearchIndex/searchResult?dictSearchField=%E7%AD%94&searchType=one
- 擠: https://dict.mini.moe.edu.tw/SearchIndex/word_detail?breadcrumbs=Search_%E6%93%A0_one&dictSearchField=%E6%93%A0&wordID=D0000778
- 烏: https://dict.concised.moe.edu.tw/dictView.jsp?ID=42643&la=0&powerMode=0
