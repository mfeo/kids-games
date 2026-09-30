import { expect, test } from 'bun:test';
import { createPlayer } from './player.js';

function setup(failure) {
  const timers = new Map();
  const results = [];
  let created = 0;
  let id = 0;
  const audio = {
    play() {
      this.paused = false;
      if (failure === 'throw') throw new Error('Unavailable');
      return failure === 'reject' ? Promise.reject(new Error('Denied')) : Promise.resolve();
    },
    pause() { this.paused = true; },
  };
  const player = createPlayer({
    createAudio() { created++; if (failure === 'constructor') throw new Error('Unsupported'); return audio; },
    schedule(fn) { timers.set(++id, fn); return id; },
    unschedule(id) { timers.delete(id); },
  });
  return { audio, player, timers, results, done: (value) => results.push(value), created: () => created };
}

test('play uses the official recording, and only completion reports success', () => {
  const h = setup();
  h.player.play('shan1', h.done);
  expect(h.audio.src).toEndWith('/audio/shan1.mp3');
  expect(h.audio.preservesPitch).toBe(true);
  expect(h.results).toEqual([]);
  const ended = h.audio.onended;
  const error = h.audio.onerror;
  ended(); error(); ended();
  expect(h.results).toEqual([true]);
  expect(h.timers.size).toBe(0);
});
for (const failure of ['throw', 'reject', 'event', 'timeout', 'constructor']) {
  test(`${failure} reports failure once and releases timers`, async () => {
    const h = setup(failure);
    h.player.play('shan1', h.done);
    if (failure === 'event') h.audio.onerror();
    if (failure === 'timeout') [...h.timers.values()][0]();
    await Promise.resolve();
    expect(h.results).toEqual([false]);
    expect(h.timers.size).toBe(0);
    if (failure !== 'constructor') expect(h.audio.paused).toBe(true);
  });
}
test('stop suppresses stale callbacks and pauses playback', () => {
  const h = setup();
  h.player.play('shan1', h.done);
  const ended = h.audio.onended;
  const timeout = [...h.timers.values()][0];
  h.player.stop(); ended(); timeout();
  expect(h.results).toEqual([]);
  expect(h.audio.paused).toBe(true);
  expect(h.timers.size).toBe(0);
});
test('replay reuses the media element and ignores a prior completion', () => {
  const h = setup();
  h.player.play('shan1', h.done);
  const ended = h.audio.onended;
  h.player.play('san1', h.done);
  ended();
  expect(h.results).toEqual([]);
  expect(h.audio.src).toEndWith('/audio/san1.mp3');
  expect(h.created()).toBe(1);
  h.audio.onended();
  expect(h.results).toEqual([true]);
});
test('invalid symbols fail without creating audio or timers', () => {
  const h = setup();
  h.player.play('?', h.done);
  expect(h.results).toEqual([false]);
  expect(h.created()).toBe(0);
  expect(h.timers.size).toBe(0);
});
