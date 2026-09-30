# Tell apart Mandarin words that differ by one easily confused Bopomofo symbol

Ear Detective (耳朵小偵探) is an independent static game with Traditional Chinese
controls, locally served recordings, and no speech synthesis or external service.
Children compare minimal pairs: two words that share their tone and all but one
symbol, such as 山 ㄕㄢ and 三 ㄙㄢ, so only that symbol tells them apart.

## Run

From this directory:

```bash
bun run dev
```

Open `http://localhost:8085`. The server listens on all local interfaces.
The shared game launcher (the site's game selection page) also lists this game;
restart its server to refresh the game list.

## Rules

- Four contrasts: ㄕ/ㄙ, ㄓ/ㄗ, ㄔ/ㄘ and ㄣ/ㄥ, each with three pairs
  (24 unchanged recordings).
- Compare mode shows one pair at a time; tapping a card plays that word.
- Challenge mode asks eight questions from the chosen contrast, four per
  symbol. Every word appears; one per symbol repeats, never back to back.
  The same symbol is never the answer three times in a row.
- Answers are the two symbols only. The word, picture and spelling stay hidden
  until the correct answer.
- Wrong answers can be retried without penalty. Correct answers score once.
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

The browser flow is covered by `bopomofo-train/browser-check.mjs`
(`bun run test:browser` in that directory). Manually verify a complete game,
wrong answers, replay, interrupted audio, and phone/tablet layouts. Listen to
each pair on a real device: physical iPad audio testing remains necessary.

See [audio/README.md](audio/README.md) for source attribution, licensing and checksums.
