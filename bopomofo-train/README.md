# Assemble a recorded Mandarin syllable by placing Bopomofo symbols into train carriages

Assemble a recorded Mandarin syllable by placing Bopomofo symbols into train carriages. This is an independent static game with Traditional Chinese
controls, locally served recordings, and no speech synthesis or external service.

## Run

From this directory:

```bash
bun run dev
```

Open `http://localhost:8083`. The server listens on all local interfaces.
The shared game launcher (the site's game selection page) also lists this game;
restart its server to refresh the game list.

## Rules

- Six non-repeating words per trip, drawn from 22 two-symbol or 14
  three-symbol words.
- Four or five shuffled tiles include the correct symbols and two distractors.
- All words use first tone, conventionally unmarked in their spelling.
- Click a tile for the next empty carriage or drag it into a specific carriage.
- Click a filled carriage to remove its symbol; dropping a different tile replaces it.
- The depart button checks the whole sequence. Incorrect order stays editable.
- A correct sequence scores once and animates the train; advance manually.
- Playback must finish before placing tiles or checking an answer.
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
This checks the train, Tone Magic House and Ear Detective
(`bopomofo-minimal-pairs`), including click and drag placement, a full trip,
all tone families and minimal pairs, answer concealment, retry and
cancellation. Requests are
fulfilled from local files; media completion and timeouts are simulated explicitly
without a network server or wall-clock timing. Real playback is checked separately.
