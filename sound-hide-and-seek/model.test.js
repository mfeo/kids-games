import { describe, expect, test } from 'bun:test';
import { startGame, answer, playback, nextQuestion } from './model.js';
import { BEGINNER, SYMBOLS, recordingUrl } from './symbols.js';

function seeded(seed) {
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
}
const ready = (options) => playback(startGame({ random: seeded(1), ...options }), 'ready');

describe('listening rounds', () => {
  for (const pool of [BEGINNER, SYMBOLS]) {
    test(`${pool.length} symbol pool maintains question and scoring invariants across 100 seeded games`, () => {
      for (let seed = 0; seed < 100; seed++) {
        const random = seeded(seed);
        let state = startGame({ pool, random });
        let previous;
        for (let round = 1; round <= 10; round++) {
          expect(state.round).toBe(round);
          expect(state.target).not.toBe(previous);
          expect(state.choices).toHaveLength(3);
          expect(new Set(state.choices).size).toBe(3);
          expect(state.choices.filter((s) => s === state.target)).toHaveLength(1);
          expect(state.choices.every((s) => pool.includes(s))).toBe(true);
          expect(state.score).toBe(round - 1);
          expect(answer(state, state.target)).toBe(state);
          state = playback(state, 'ready');
          const before = JSON.stringify(state);
          const wrong = answer(state, state.choices.find((s) => s !== state.target));
          expect(wrong.score).toBe(state.score);
          expect(wrong.target).toBe(state.target);
          expect(wrong.choices).toBe(state.choices);
          expect(JSON.stringify(state)).toBe(before);
          expect(nextQuestion(wrong, random)).toBe(wrong);
          state = answer(wrong, state.target);
          expect(state.score).toBe(round);
          expect(answer(state, state.target)).toBe(state);
          previous = state.target;
          state = nextQuestion(state, random);
        }
        expect(state.screen).toBe('complete');
        expect(state.score).toBe(10);
        expect(nextQuestion(state)).toBe(state);
        expect(playback(state, 'error')).toBe(state);
      }
    });
  }
  test('replay preserves the question, choices, progress and score', () => {
    const state = ready();
    const replaying = playback(state, 'playing');
    expect(answer(replaying, state.target)).toBe(replaying);
    expect(playback(replaying, 'ready')).toEqual(state);
  });
  test('audio failure blocks scoring until a successful retry', () => {
    const state = playback(ready(), 'error');
    expect(answer(state, state.target)).toBe(state);
    expect(answer(playback(state, 'ready'), state.target).score).toBe(1);
  });
  test('invalid answers and playback events do not change state', () => {
    const state = ready();
    for (const value of [null, undefined, '', 'invalid', 'ˊ']) expect(answer(state, value)).toBe(state);
    expect(playback(state, 'invalid')).toBe(state);
    expect(answer(null, 'ㄅ')).toBeNull();
    expect(nextQuestion(null)).toBeNull();
  });
  test('restart has fresh progress and cannot change an earlier game', () => {
    const prior = answer(ready(), ready().target);
    const before = JSON.stringify(prior);
    expect(startGame({ random: seeded(2) }).score).toBe(0);
    expect(startGame({ random: seeded(2) }).round).toBe(1);
    expect(JSON.stringify(prior)).toBe(before);
  });
  for (const rounds of [1, 100]) test(`supports the ${rounds}-round boundary`, () => {
    let state = ready({ rounds });
    for (let i = 0; i < rounds; i++) {
      state = nextQuestion(answer(playback(state, 'ready'), state.target), seeded(i));
    }
    expect(state.screen).toBe('complete');
    expect(state.score).toBe(rounds);
  });
  for (const rounds of [0, -1, 101, 1.5, NaN, Infinity, '10']) test(`rejects invalid rounds ${rounds}`, () => {
    expect(() => startGame({ rounds })).toThrow(RangeError);
  });
  for (const pool of [null, [], ['ㄅ', 'ㄆ'], ['ㄅ', 'ㄆ', 'ㄆ'], ['ㄅ', 'ㄆ', 'x']]) {
    test(`rejects invalid pool ${JSON.stringify(pool)}`, () => expect(() => startGame({ pool })).toThrow(RangeError));
  }
  for (const value of [0, 1 - Number.EPSILON]) test(`handles random boundary ${value}`, () => {
    expect(new Set(startGame({ random: () => value }).choices).size).toBe(3);
  });
  for (const value of [-1, 1, NaN, Infinity]) test(`rejects invalid random value ${value}`, () => {
    expect(() => startGame({ random: () => value })).toThrow(RangeError);
  });
  test('all three answer positions and all symbols are reachable', () => {
    const positions = new Set();
    const targets = new Set();
    for (let i = 0; i < 500; i++) {
      const state = startGame({ pool: SYMBOLS, random: seeded(i) });
      positions.add(state.choices.indexOf(state.target));
      targets.add(state.target);
    }
    expect(positions.size).toBe(3);
    expect(targets.size).toBe(37);
  });
  test('unknown symbols cannot resolve to an audio file', () => {
    for (const value of ['../F1.WAV', '', undefined, 'ˊ']) expect(() => recordingUrl(value)).toThrow(RangeError);
  });
});
