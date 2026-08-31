import { describe, expect, test } from 'bun:test';
import { pickVoice, buildSpeechText, describeVoice, estimateSpeechTimeout } from './speech.js';
import { findSymbol } from './bopomofo-data.js';

const voice = (name, lang) => ({ name, lang });

describe('pickVoice', () => {
  test('prefers a Taiwanese Mandarin voice', () => {
    const voices = [voice('A', 'en-US'), voice('B', 'zh-CN'), voice('C', 'zh-TW')];
    expect(pickVoice(voices).name).toBe('C');
  });

  test('falls back to any Chinese voice when zh-TW is missing', () => {
    expect(pickVoice([voice('A', 'en-US'), voice('B', 'zh-CN')]).name).toBe('B');
  });

  test('accepts underscore locale tags such as zh_TW', () => {
    expect(pickVoice([voice('A', 'zh_TW')]).name).toBe('A');
  });

  test('returns null when no Chinese voice exists', () => {
    expect(pickVoice([voice('A', 'en-US')])).toBeNull();
  });

  test('returns null for an empty or missing list', () => {
    expect(pickVoice([])).toBeNull();
    expect(pickVoice(undefined)).toBeNull();
  });
});

describe('buildSpeechText', () => {
  const bo = findSymbol('ㄅ');
  const secondTone = findSymbol('ˊ');

  test('speaks a bare symbol when a Chinese voice is available', () => {
    expect(buildSpeechText(bo, { mode: 'symbol', hasChineseVoice: true })).toBe('ㄅ');
  });

  test('adds the example word in withWord mode', () => {
    expect(buildSpeechText(bo, { mode: 'withWord', hasChineseVoice: true })).toBe('ㄅ，波');
  });

  test('degrades to symbol plus example word when no Chinese voice was found', () => {
    expect(buildSpeechText(bo, { mode: 'symbol', hasChineseVoice: false })).toBe('ㄅ，波');
  });

  test('always speaks the name of a tone, since the mark itself is unspeakable', () => {
    expect(buildSpeechText(secondTone, { mode: 'symbol', hasChineseVoice: true })).toBe('二聲，麻');
    expect(buildSpeechText(secondTone, { mode: 'withWord', hasChineseVoice: false })).toBe('二聲，麻');
  });

  test('returns an empty string for a missing cell instead of throwing', () => {
    expect(buildSpeechText(undefined)).toBe('');
    expect(buildSpeechText(null, { mode: 'withWord' })).toBe('');
  });

  test('an explicit word overrides the default example', () => {
    expect(buildSpeechText(bo, { mode: 'withWord', word: '筆' })).toBe('ㄅ，筆');
    expect(buildSpeechText(secondTone, { word: '魚' })).toBe('二聲，魚');
  });

  test('falls back to the default example when no word is given', () => {
    expect(buildSpeechText(bo, { mode: 'withWord', word: '' })).toBe('ㄅ，波');
    expect(buildSpeechText(bo, { mode: 'withWord', word: undefined })).toBe('ㄅ，波');
  });

  test('an overriding word never changes bare-symbol mode', () => {
    expect(buildSpeechText(bo, { mode: 'symbol', hasChineseVoice: true, word: '筆' })).toBe('ㄅ');
  });

  test('does not mutate the cell it is given', () => {
    const before = JSON.stringify(bo);
    buildSpeechText(bo, { mode: 'withWord', hasChineseVoice: false });
    expect(JSON.stringify(bo)).toBe(before);
  });
});

describe('describeVoice', () => {
  test('names the voice in use', () => {
    expect(describeVoice(voice('Mei-Jia', 'zh-TW'))).toBe('Mei-Jia（zh-TW）');
  });

  test('explains the fallback when no voice was found', () => {
    expect(describeVoice(null)).toContain('未找到中文語音');
  });
});

describe('estimateSpeechTimeout', () => {
  test('grows with the length of the text', () => {
    expect(estimateSpeechTimeout('ㄅ，波')).toBeGreaterThan(estimateSpeechTimeout('ㄅ'));
  });

  test('allows more time when speech is slowed down', () => {
    expect(estimateSpeechTimeout('ㄅ', 0.5)).toBeGreaterThan(estimateSpeechTimeout('ㄅ', 1));
  });

  test('still returns a usable floor for empty or missing text', () => {
    expect(estimateSpeechTimeout('')).toBeGreaterThanOrEqual(1500);
    expect(estimateSpeechTimeout(undefined)).toBeGreaterThanOrEqual(1500);
  });

  test('does not divide by zero or go negative on a bogus rate', () => {
    expect(estimateSpeechTimeout('ㄅ', 0)).toBeGreaterThan(0);
    expect(Number.isFinite(estimateSpeechTimeout('ㄅ', -1))).toBe(true);
    expect(estimateSpeechTimeout('ㄅ', -1)).toBeGreaterThan(0);
  });
});
