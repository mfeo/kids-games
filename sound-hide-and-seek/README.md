# Sound Hide and Seek

A standalone Traditional Chinese listening game. Children hear a Ministry of
Education Bopomofo recording and select its symbol from three choices. The
question never displays a target, example word, or picture hint.

## Run

From this directory:

```bash
bun run dev
```

Open `http://localhost:8082`. The server accepts local network connections.
The game is also registered as `sound-hide-and-seek` in the shared game launcher
(the site's game selection page). Restart that server to refresh its game list.
No build step or external runtime service is required. Audio is served locally.

## Rules

- Beginner pool: ㄅ, ㄆ, ㄇ, ㄈ. Full pool: all 37 symbols, excluding tone marks.
- Ten rounds, three distinct choices, one correct answer per question.
- No consecutive repeat of the target. There is no countdown or score penalty.
- A recording must finish successfully before choices are enabled.
- Replay preserves the current question. Correct answers award one star once.
- Children explicitly advance after each correct answer; ten stars finish a game.
- Failed or blocked playback offers a retry without exposing the answer.
- Returning home or hiding the page cancels playback. Resume with the replay button.

`model.js` contains the immutable question and scoring transitions. `player.js`
plays recordings and handles cancellation and failures. `game.js` connects these
to the page and manages focus. Tests inject random sequences and media events,
so they do not use real timers, audio devices, or network connections.

## Validation

```bash
bun test
```

Manual checks: play a full round on a phone or tablet, replay several times,
select a wrong answer, then the correct answer, and return home while audio is
playing. Test a blocked recording and retry. Check that the answer is not
revealed before a successful choice. Physical iPad testing is still required.

Audio provenance and the Creative Commons Attribution 4.0 International license
are documented in [audio/README.md](audio/README.md). Original files are unchanged.
