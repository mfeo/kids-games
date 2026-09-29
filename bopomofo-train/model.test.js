import { expect, test } from 'bun:test';
import { WORDS, recordingUrl } from './data.js';
import { startGame, playback, place, remove, check, nextQuestion } from './model.js';
const seeded = (seed) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const ready = (level = 'two') => playback(startGame(level, seeded(5)), 'ready');
for (const level of ['two', 'three']) {
  test(`${level}: six stations preserve choices, order, immutability and single scoring across 50 seeds`, () => {
    for (let seed = 0; seed < 50; seed++) {
      const random = seeded(seed);
      let state = startGame(level, random);
      expect(new Set(state.deck.map((w) => w.id)).size).toBe(6);
      for (let round = 0; round < 6; round++) {
        expect(state.round).toBe(round);
        expect(state.word.parts).toHaveLength(level === 'two' ? 2 : 3);
        expect(new Set(state.choices).size).toBe(state.word.parts.length + 2);
        expect(state.word.parts.every((s) => state.choices.includes(s))).toBe(true);
        expect(place(state, state.word.parts[0])).toBe(state);
        state = playback(state, 'ready');
        const original = state;
        const before = JSON.stringify(state);
        let wrong = state;
        for (const symbol of [...state.word.parts].reverse()) wrong = place(wrong, symbol);
        wrong = check(wrong);
        expect(wrong.solved).toBe(false);
        expect(wrong.score).toBe(round);
        expect(wrong.feedback).toBe('retry');
        expect(nextQuestion(wrong, random)).toBe(wrong);
        for (let i = 0; i < wrong.slots.length; i++) wrong = remove(wrong, i);
        for (const symbol of state.word.parts) wrong = place(wrong, symbol);
        state = check(wrong);
        expect(state.score).toBe(round + 1);
        expect(state.solved).toBe(true);
        expect(check(state)).toBe(state);
        expect(remove(state, 0)).toBe(state);
        expect(JSON.stringify(original)).toBe(before);
        state = nextQuestion(state, random);
      }
      expect(state.screen).toBe('complete');
      expect(state.score).toBe(6);
      expect(nextQuestion(state)).toBe(state);
      expect(playback(state, 'error')).toBe(state);
    }
  });
}
test('placing into an explicit carriage replaces its symbol without duplicating tiles', () => {
  const state = ready();
  const first = place(state, state.choices[0], 1);
  expect(first.slots[1]).toBe(state.choices[0]);
  expect(place(first, state.choices[0], 0)).toBe(first);
  const replacement = place(first, state.choices[1], 1);
  expect(replacement.slots[1]).toBe(state.choices[1]);
  expect(first.slots[1]).toBe(state.choices[0]);
  expect(state.slots).toEqual([null, null]);
});
test('invalid input and incomplete answers cannot change progress', () => {
  const state = ready();
  for (const index of [-1, 2, NaN, 1.5, '0']) {
    expect(place(state, state.choices[0], index)).toBe(state);
    expect(remove(state, index)).toBe(state);
  }
  for (const value of [undefined, null, '', '?', 'ˊ']) expect(place(state, value)).toBe(state);
  expect(check(state)).toBe(state);
  expect(remove(state, 0)).toBe(state);
  expect(place(null, 'ㄅ')).toBeNull();
  expect(check(null)).toBeNull();
  expect(nextQuestion(null)).toBeNull();
  expect(playback(state, 'invalid')).toBe(state);
});
test('replay and playback failures preserve carriage contents and score', () => {
  let state = ready();
  for (const symbol of state.word.parts) state = place(state, symbol);
  for (const status of ['playing', 'error', 'idle']) {
    const pending = playback(state, status);
    expect(check(pending)).toBe(pending);
    expect(pending.slots).toBe(state.slots);
    expect(pending.score).toBe(0);
    expect(playback(pending, 'ready')).toEqual(state);
  }
  expect(check(playback(playback(state, 'error'), 'ready')).solved).toBe(true);
});
test('restarting resets progress without modifying the prior game', () => {
  let state = ready();
  for (const s of state.word.parts) state = place(state, s);
  state = check(state);
  const before = JSON.stringify(state);
  const restarted = ready();
  expect(restarted.score).toBe(0);
  expect(restarted.round).toBe(0);
  expect(JSON.stringify(state)).toBe(before);
});
test('all vocabulary has distinct two or three symbol first-tone spelling', () => {
  expect(WORDS).toHaveLength(36);
  expect(new Set(WORDS.map((w) => w.id)).size).toBe(36);
  for (const word of WORDS) {
    expect(word.id.endsWith('1')).toBe(true);
    expect(word.parts.join('')).toBe(word.zhuyin);
    expect(new Set(word.parts).size).toBe(word.parts.length);
    expect([2, 3]).toContain(word.parts.length);
  }
});
test('the curriculum lists every first-tone word with its spelling and picture', () => {
  expect(WORDS.map((w) => `${w.word}${w.zhuyin}${w.emoji}`)).toEqual([
    '貓ㄇㄠ🐱', '包ㄅㄠ🎒', '刀ㄉㄠ🍴', '飛ㄈㄟ🕊️', '豬ㄓㄨ🐷', '車ㄔㄜ🚗', '山ㄕㄢ⛰️', '杯ㄅㄟ🥤',
    '湯ㄊㄤ🍲', '梯ㄊㄧ🪜', '拍ㄆㄞ👏', '哭ㄎㄨ😭', '擦ㄘㄚ🧽', '三ㄙㄢ3️⃣', '針ㄓㄣ🪡',
    '燈ㄉㄥ💡', '風ㄈㄥ🌬️', '雞ㄐㄧ🐔', '書ㄕㄨ📖', '歌ㄍㄜ🎵', '蛙ㄨㄚ🐸', '鴨ㄧㄚ🦆',
    '花ㄏㄨㄚ🌸', '瓜ㄍㄨㄚ🍉', '蝦ㄒㄧㄚ🦐', '家ㄐㄧㄚ🏠', '光ㄍㄨㄤ☀️', '窗ㄔㄨㄤ🪟',
    '鍋ㄍㄨㄛ🍳', '秋ㄑㄧㄡ🍂', '星ㄒㄧㄥ⭐', '冰ㄅㄧㄥ🧊', '心ㄒㄧㄣ❤️', '鐘ㄓㄨㄥ⏰', '箱ㄒㄧㄤ📦', '天ㄊㄧㄢ🌤️',
  ]);
  expect(new Set(WORDS.map((w) => w.emoji)).size).toBe(WORDS.length);
});
for (const [level, size] of [['two', 22], ['three', 14]]) {
  test(`${level}: trips draw from all ${size} words and vary between seeds`, () => {
    const seen = new Set();
    const decks = new Set();
    for (let seed = 0; seed < 200; seed++) {
      const deck = startGame(level, seeded(seed)).deck.map((w) => w.id);
      deck.forEach((id) => seen.add(id));
      decks.add([...deck].sort().join());
    }
    expect(seen.size).toBe(size);
    expect(decks.size).toBeGreaterThan(1);
  });
}
for (const value of [-1, 1, NaN, Infinity]) test(`invalid randomness ${value} throws`, () => expect(() => startGame('two', () => value)).toThrow(RangeError));
for (const value of [0, 1 - Number.EPSILON]) test(`random boundary ${value} generates valid choices`, () => expect(startGame('three', () => value).choices).toHaveLength(5));
test('unknown levels and recordings are rejected', () => {
  expect(() => startGame('other')).toThrow(RangeError);
  expect(() => recordingUrl('../outside')).toThrow(RangeError);
});
