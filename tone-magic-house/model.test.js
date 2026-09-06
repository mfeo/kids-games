import { expect, test } from 'bun:test';
import { TONES, GROUPS, recordingUrl } from './data.js';
import { explore, challenge, playback, choose, nextQuestion } from './model.js';
const seeded = (seed) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
for (const group of GROUPS) {
  test(`${group.id}: exploration changes the word and pronunciation but never scores`, () => {
    const initial = explore(group.id);
    for (let tone = 1; tone <= 4; tone++) {
      const state = choose(initial, tone);
      expect(state.word).toBe(group.examples[tone - 1]);
      expect(state.word.tone).toBe(tone);
      expect(state.score).toBe(0);
      expect(state.audio).toBe('idle');
      expect(initial.word).toBe(group.examples[0]);
    }
  });
  test(`${group.id}: all four tones occur twice and each correct answer scores once across 50 seeds`, () => {
    for (let seed = 0; seed < 50; seed++) {
      let state = challenge(group.id, seeded(seed));
      for (const tone of TONES) expect(state.deck.filter((w) => w.tone === tone.number)).toHaveLength(2);
      for (let i = 0; i < 8; i++) {
        expect(state.round).toBe(i);
        expect(choose(state, state.word.tone)).toBe(state);
        state = playback(state, 'ready');
        const before = JSON.stringify(state);
        const wrong = choose(state, state.word.tone % 4 + 1);
        expect(wrong.score).toBe(i);
        expect(wrong.word).toBe(state.word);
        expect(nextQuestion(wrong)).toBe(wrong);
        expect(JSON.stringify(state)).toBe(before);
        state = choose(wrong, state.word.tone);
        expect(state.score).toBe(i + 1);
        expect(state.solved).toBe(true);
        expect(choose(state, state.word.tone)).toBe(state);
        state = nextQuestion(state);
      }
      expect(state.mode).toBe('complete');
      expect(state.score).toBe(8);
      expect(choose(state, 1)).toBe(state);
      expect(nextQuestion(state)).toBe(state);
    }
  });
}
test('first tone is unmarked in word spelling; the other marks are appended', () => {
  expect(GROUPS[0].examples.map((w) => [w.word, w.zhuyin])).toEqual([
    ['媽', 'ㄇㄚ'], ['麻', 'ㄇㄚˊ'], ['馬', 'ㄇㄚˇ'], ['罵', 'ㄇㄚˋ'],
  ]);
  for (const group of GROUPS) {
    expect(group.examples[0].zhuyin).toBe(group.base);
    for (let i = 1; i < 4; i++) expect(group.examples[i].zhuyin).toBe(group.base + ['','ˊ','ˇ','ˋ'][i]);
  }
});
test('replay and errors preserve the question and block scoring until retry succeeds', () => {
  const state = challenge('ma', seeded(1));
  for (const status of ['playing', 'idle', 'error']) {
    const changed = playback(state, status);
    expect(changed.word).toBe(state.word);
    expect(changed.score).toBe(0);
    expect(choose(changed, state.word.tone)).toBe(changed);
  }
  expect(choose(playback(state, 'ready'), state.word.tone).score).toBe(1);
});
test('changing family starts fresh and does not mutate the previous state', () => {
  const state = choose(playback(challenge('ma', seeded(0)), 'ready'), challenge('ma', seeded(0)).word.tone);
  const before = JSON.stringify(state);
  expect(explore('yi').word.id).toBe('yi1');
  expect(challenge('tang', seeded(1)).score).toBe(0);
  expect(JSON.stringify(state)).toBe(before);
});
test('invalid selections, events, families and recording paths cannot change game state', () => {
  const state = playback(challenge(), 'ready');
  for (const tone of [null, undefined, 0, 5, 1.5, NaN, '1']) {
    expect(choose(state, tone)).toBe(state);
    expect(() => explore('ma', tone)).toThrow(RangeError);
  }
  expect(choose(null, 1)).toBeNull();
  expect(playback(state, 'unknown')).toBe(state);
  expect(() => explore('unknown')).toThrow(RangeError);
  expect(() => challenge('unknown')).toThrow(RangeError);
  expect(() => recordingUrl('ma5')).toThrow(RangeError);
});
for (const value of [-1, 1, NaN, Infinity]) test(`invalid randomness ${value} throws`, () => expect(() => challenge('ma', () => value)).toThrow(RangeError));
for (const value of [0, 1 - Number.EPSILON]) test(`random boundary ${value} preserves balanced tones`, () => expect(challenge('ma', () => value).deck).toHaveLength(8));

const additions = [
  ['ba', 'ㄅㄚ', '八拔把爸'], ['da', 'ㄉㄚ', '搭答打大'],
  ['tu', 'ㄊㄨ', '禿圖土兔'], ['ji', 'ㄐㄧ', '雞急擠寄'], ['wu', 'ㄨ', '烏無五霧'],
];
for (const [id, base, words] of additions) {
  test(`${id} exposes the four verified tone examples and supports challenge mode`, () => {
    const group = GROUPS.find((item) => item.id === id);
    expect(group).toBeDefined();
    expect(group.base).toBe(base);
    expect(group.examples.map((word) => word.word).join('')).toBe(words);
    expect(group.examples.map((word) => word.tone)).toEqual([1, 2, 3, 4]);
    for (let tone = 1; tone <= 4; tone++) {
      expect(choose(explore(id), tone).word.id).toBe(`${id}${tone}`);
    }
    const state = playback(challenge(id, seeded(1)), 'ready');
    expect(state.deck.every((word) => word.id.startsWith(id))).toBe(true);
    expect(choose(state, state.word.tone).score).toBe(1);
  });
}
