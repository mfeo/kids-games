import { expect, test } from 'bun:test';
import { CONTRASTS, WORDS, recordingUrl } from './data.js';
import { explore, challenge, playback, choose, nextPair, nextQuestion } from './model.js';
const seeded = (seed) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const TONE_MARKS = { 2: 'ˊ', 3: 'ˇ', 4: 'ˋ' };

test('the first release covers the four most common confusions', () => {
  expect(CONTRASTS.map((c) => c.symbols.join(''))).toEqual(['ㄕㄙ', 'ㄓㄗ', 'ㄔㄘ', 'ㄣㄥ']);
});
for (const contrast of CONTRASTS) {
  test(`${contrast.id}: every pair differs only by the contrasted symbol and shares its tone`, () => {
    const [a, b] = contrast.symbols;
    expect(contrast.pairs.length).toBeGreaterThanOrEqual(3);
    for (const [left, right] of contrast.pairs) {
      expect([left.symbol, right.symbol]).toEqual([a, b]);
      expect(left.zhuyin.split(a)).toHaveLength(2);
      expect(left.zhuyin.replace(a, b)).toBe(right.zhuyin);
      expect(left.tone).toBe(right.tone);
      for (const word of [left, right]) {
        expect(word.zhuyin.endsWith(TONE_MARKS[word.tone] ?? '')).toBe(true);
        if (word.tone === 1) expect(Object.values(TONE_MARKS).some((m) => word.zhuyin.includes(m))).toBe(false);
        expect(word.word && word.emoji && word.meaning).toBeTruthy();
      }
    }
  });
  test(`${contrast.id}: exploring hears either side of every pair but never scores`, () => {
    let state = explore(contrast.id);
    for (let i = 0; i < contrast.pairs.length; i++) {
      expect(state.pair).toBe(contrast.pairs[i]);
      for (const [side, symbol] of contrast.symbols.entries()) {
        const heard = choose(state, symbol);
        expect(heard.word).toBe(contrast.pairs[i][side]);
        expect(heard.score).toBe(0);
        expect(heard.audio).toBe('idle');
      }
      state = nextPair(state);
    }
    expect(state.pair).toBe(contrast.pairs[0]);
  });
  test(`${contrast.id}: decks are balanced, varied and each answer scores once across 200 seeds`, () => {
    for (let seed = 0; seed < 200; seed++) {
      let state = challenge(contrast.id, seeded(seed));
      const deck = state.deck;
      expect(deck).toHaveLength(8);
      for (const symbol of contrast.symbols) expect(deck.filter((w) => w.symbol === symbol)).toHaveLength(4);
      expect(new Set(deck)).toEqual(new Set(contrast.pairs.flat()));
      for (let i = 1; i < deck.length; i++) expect(deck[i]).not.toBe(deck[i - 1]);
      for (let i = 2; i < deck.length; i++) {
        expect(deck[i].symbol === deck[i - 1].symbol && deck[i].symbol === deck[i - 2].symbol).toBe(false);
      }
      for (let i = 0; i < 8; i++) {
        expect(state.round).toBe(i);
        expect(choose(state, state.word.symbol)).toBe(state);
        state = playback(state, 'ready');
        const before = JSON.stringify(state);
        const other = contrast.symbols.find((s) => s !== state.word.symbol);
        const wrong = choose(state, other);
        expect(wrong.wrongSymbol).toBe(other);
        expect(wrong.score).toBe(i);
        expect(wrong.word).toBe(state.word);
        expect(nextQuestion(wrong)).toBe(wrong);
        expect(JSON.stringify(state)).toBe(before);
        state = choose(wrong, state.word.symbol);
        expect(state.score).toBe(i + 1);
        expect(state.solved).toBe(true);
        expect(state.wrongSymbol).toBeNull();
        expect(choose(state, state.word.symbol)).toBe(state);
        state = nextQuestion(state);
      }
      expect(state.mode).toBe('complete');
      expect(state.score).toBe(8);
      expect(choose(state, contrast.symbols[0])).toBe(state);
      expect(nextQuestion(state)).toBe(state);
      expect(playback(state, 'ready')).toBe(state);
    }
  });
}
test('replay and errors preserve the question and block scoring until playback succeeds', () => {
  const state = challenge('sh-s', seeded(1));
  for (const status of ['playing', 'idle', 'error']) {
    const changed = playback(state, status);
    expect(changed.word).toBe(state.word);
    expect(changed.score).toBe(0);
    expect(choose(changed, state.word.symbol)).toBe(changed);
  }
  expect(choose(playback(state, 'ready'), state.word.symbol).score).toBe(1);
});
test('a question can be answered before its previous playback finishes only after replay completes', () => {
  const ready = playback(challenge('zh-z', seeded(2)), 'ready');
  const replaying = playback(ready, 'playing');
  expect(choose(replaying, ready.word.symbol)).toBe(replaying);
  expect(choose(playback(replaying, 'ready'), ready.word.symbol).solved).toBe(true);
});
test('changing contrast starts fresh and does not mutate the previous state', () => {
  const first = playback(challenge('sh-s', seeded(0)), 'ready');
  const state = choose(first, first.word.symbol);
  const before = JSON.stringify(state);
  expect(explore('en-eng').word.id).toBe('xin1');
  expect(challenge('ch-c', seeded(1)).score).toBe(0);
  expect(nextPair(explore('sh-s')).word.id).toBe('shi1');
  expect(JSON.stringify(state)).toBe(before);
});
test('invalid selections, events, contrasts and recording paths cannot change game state', () => {
  const state = playback(challenge(), 'ready');
  const exploring = explore();
  for (const symbol of [null, undefined, '', 'ㄅ', 'ㄣ', 0]) {
    expect(choose(state, symbol)).toBe(state);
    expect(choose(exploring, symbol)).toBe(exploring);
  }
  expect(choose(null, 'ㄕ')).toBeNull();
  expect(playback(state, 'unknown')).toBe(state);
  expect(nextPair(state)).toBe(state);
  expect(nextPair(null)).toBeNull();
  expect(nextQuestion(exploring)).toBe(exploring);
  expect(() => explore('unknown')).toThrow(RangeError);
  expect(() => challenge('unknown')).toThrow(RangeError);
  expect(() => recordingUrl('ma1')).toThrow(RangeError);
  expect(recordingUrl(WORDS[0].id)).toEndWith('/audio/shan1.mp3');
});
for (const value of [-1, 1, NaN, Infinity]) {
  test(`invalid randomness ${value} throws`, () => expect(() => challenge('sh-s', () => value)).toThrow(RangeError));
}
for (const value of [0, 1 - Number.EPSILON]) {
  test(`random boundary ${value} still builds a balanced deck without triple runs`, () => {
    const deck = challenge('sh-s', () => value).deck;
    expect(deck.filter((w) => w.symbol === 'ㄕ')).toHaveLength(4);
    for (let i = 2; i < deck.length; i++) {
      expect(deck[i].symbol === deck[i - 1].symbol && deck[i].symbol === deck[i - 2].symbol).toBe(false);
    }
    for (let i = 1; i < deck.length; i++) expect(deck[i]).not.toBe(deck[i - 1]);
  });
}
