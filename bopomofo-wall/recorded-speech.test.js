import { afterEach, beforeEach, expect, test } from 'bun:test';
import { loadVoice, speakCell, stopSpeech } from './speech.js';
import { findSymbol } from './bopomofo-data.js';

let saved;
let clips;
let utterances;
let timers;
let playFailure;

beforeEach(() => {
  saved = Object.fromEntries(['window', 'Audio', 'SpeechSynthesisUtterance', 'setTimeout', 'clearTimeout']
    .map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  clips = [];
  utterances = [];
  timers = new Map();
  playFailure = null;
  let timerId = 0;
  globalThis.setTimeout = (callback) => { timers.set(++timerId, callback); return timerId; };
  globalThis.clearTimeout = (id) => timers.delete(id);
  globalThis.window = { speechSynthesis: {
    getVoices: () => [{ name: 'Mei-Jia', lang: 'zh-TW' }],
    cancel() {},
    speak(utterance) { utterances.push(utterance); },
  } };
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  globalThis.Audio = class {
    constructor() { clips.push(this); }
    pause() { this.paused = true; }
    play() {
      this.paused = false;
      if (playFailure === 'throw') throw new Error('Playback unavailable');
      return playFailure === 'reject' ? Promise.reject(new Error('Playback denied')) : Promise.resolve();
    }
  };
  loadVoice();
});

afterEach(() => {
  stopSpeech();
  for (const [key, descriptor] of Object.entries(saved)) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else delete globalThis[key];
  }
  loadVoice();
});

// File order from the Ministry of Education handbook, not the wall layout.
const officialOrder = [...'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦㄧㄨㄩ'];

for (const [index, symbol] of officialOrder.entries()) {
  const file = `F${index + 1}.WAV`;
  test(`${symbol} plays its official recording without synthesizing the symbol`, () => {
    let ended = 0;
    speakCell(findSymbol(symbol), { onEnd: () => ended++ });
    expect(clips).toHaveLength(1);
    expect(String(clips[0].src)).toEndWith(`/audio/${file}`);
    expect(utterances).toHaveLength(0);
    expect(ended).toBe(0);
    clips[0].onended();
    expect(ended).toBe(1);
    expect(timers.size).toBe(0);
  });
}

test('withWord speaks the selected example only after the recording ends', () => {
  let ended = 0;
  speakCell(findSymbol('ㄆ'), { mode: 'withWord', word: '跑', onEnd: () => ended++ });
  expect(utterances).toHaveLength(0);
  clips[0].onended();
  expect(utterances.map((u) => u.text)).toEqual(['跑']);
  expect(ended).toBe(0);
  utterances[0].onend();
  expect(ended).toBe(1);
});

test('recordings work without a speech engine or Chinese voice', () => {
  delete window.speechSynthesis;
  loadVoice();
  speakCell(findSymbol('ㄈ'));
  expect(clips).toHaveLength(1);
  expect(utterances).toHaveLength(0);
});

for (const rate of [0.4, 1.2]) {
  test(`recordings respect the speed control boundary ${rate}`, () => {
    speakCell(findSymbol('ㄅ'), { rate });
    expect(clips[0].playbackRate).toBe(rate);
    expect(clips[0].preservesPitch).toBe(true);
  });
}

for (const rate of [0, -1, NaN, Infinity]) {
  test(`invalid recording speed ${rate} uses the default`, () => {
    speakCell(findSymbol('ㄅ'), { rate });
    expect(clips[0].playbackRate).toBe(0.7);
  });
}

for (const failure of ['throw', 'reject', 'event', 'timeout']) {
  test(`recording ${failure} completes once without reverting to incorrect synthesis`, async () => {
    let ended = 0;
    playFailure = failure;
    speakCell(findSymbol('ㄈ'), { mode: 'withWord', onEnd: () => ended++ });
    if (failure === 'event') clips[0].onerror();
    if (failure === 'timeout') [...timers.values()][0]();
    await Promise.resolve();
    await Promise.resolve();
    expect(ended).toBe(1);
    expect(utterances).toHaveLength(0);
    expect(timers.size).toBe(0);
    expect(clips[0].paused).toBe(true);
  });
}

test('stopping prevents late recording events from speaking an example or advancing', () => {
  let ended = 0;
  speakCell(findSymbol('ㄅ'), { mode: 'withWord', onEnd: () => ended++ });
  const lateEnd = clips[0].onended;
  stopSpeech();
  lateEnd();
  expect(clips[0].paused).toBe(true);
  expect(utterances).toHaveLength(0);
  expect(ended).toBe(0);
  expect(timers.size).toBe(0);
});

test('a new tap cancels the old recording and ignores its late completion', () => {
  let ended = 0;
  speakCell(findSymbol('ㄅ'), { mode: 'withWord', onEnd: () => ended++ });
  const lateEnd = clips[0].onended;
  speakCell(findSymbol('ㄇ'));
  lateEnd();
  expect(clips[0].paused).toBe(true);
  expect(clips).toHaveLength(2);
  expect(String(clips[1].src)).toEndWith('/audio/F3.WAV');
  expect(clips[1].paused).toBe(false);
  expect(utterances).toHaveLength(0);
  expect(ended).toBe(0);
});

test('switching from a recorded symbol to a tone preserves tone speech', () => {
  speakCell(findSymbol('ㄇ'));
  speakCell(findSymbol('ˊ'));
  expect(clips).toHaveLength(1);
  expect(clips[0].paused).toBe(true);
  expect(utterances.map((u) => u.text)).toEqual(['二聲，麻']);
});

test('missing cells complete without playback or changes to the source cell', () => {
  let ended = 0;
  speakCell(null, { onEnd: () => ended++ });
  expect(ended).toBe(1);
  expect(clips).toHaveLength(0);
  expect(utterances).toHaveLength(0);
  const cell = findSymbol('ㄅ');
  const before = JSON.stringify(cell);
  speakCell(cell, { word: '筆' });
  expect(JSON.stringify(cell)).toBe(before);
});

for (const symbol of officialOrder) {
  test(`${symbol} keeps the selected example separate from its recording`, () => {
    const cell = findSymbol(symbol);
    const before = JSON.stringify(cell);
    const word = cell.words.at(-1).word;
    let ended = 0;
    speakCell(cell, { mode: 'withWord', word, onEnd: () => ended++ });
    expect(utterances).toHaveLength(0);
    clips[0].onended();
    expect(utterances.map((u) => u.text)).toEqual([word]);
    utterances[0].onend();
    expect(ended).toBe(1);
    expect(JSON.stringify(cell)).toBe(before);
  });

  test(`${symbol} plays without installed Chinese voices`, () => {
    window.speechSynthesis.getVoices = () => [];
    loadVoice();
    speakCell(findSymbol(symbol));
    expect(clips).toHaveLength(1);
    expect(utterances).toHaveLength(0);
  });
}
